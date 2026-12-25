import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { useImageConversion } from "./useImageConversion";

// Capture worker instances created during tests
let workerInstances: Array<{
	postMessage: ReturnType<typeof vi.fn>;
	terminate: ReturnType<typeof vi.fn>;
	onmessage: ((event: MessageEvent) => void) | null;
	onerror: ((event: ErrorEvent) => void) | null;
	addEventListener: ReturnType<typeof vi.fn>;
	removeEventListener: ReturnType<typeof vi.fn>;
}>;

beforeEach(() => {
	workerInstances = [];
	vi.mocked(globalThis.Worker).mockImplementation(function () {
		const instance = {
			postMessage: vi.fn(),
			terminate: vi.fn(),
			onmessage: null as ((event: MessageEvent) => void) | null,
			onerror: null as ((event: ErrorEvent) => void) | null,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		};
		workerInstances.push(instance);
		return instance;
	} as unknown as new (
		scriptURL: string | URL,
		options?: WorkerOptions,
	) => Worker);
});

describe("useImageConversion", () => {
	const fileData = new Uint8Array([0x47, 0x49, 0x46, 0x38]); // GIF magic bytes

	it("should auto-convert on mount and reach converted status on success", () => {
		const { result } = renderHook(() => useImageConversion(() => fileData));

		// Worker should have been created and postMessage called
		expect(workerInstances).toHaveLength(1);
		expect(workerInstances[0].postMessage).toHaveBeenCalledWith(fileData);
		expect(result.state().status).toBe("converting");

		// Simulate worker success response
		const converted = new Uint8Array([0x52, 0x49, 0x46, 0x46]); // RIFF header
		workerInstances[0].onmessage?.({
			data: { type: "success", data: converted },
		} as MessageEvent);
		flush();

		expect(result.state().status).toBe("converted");
		expect(result.state().convertedData).toBe(converted);
		expect(result.state().convertedSize).toBe(converted.byteLength);
	});

	it("should set error status when worker sends error message", () => {
		const { result } = renderHook(() => useImageConversion(() => fileData));

		workerInstances[0].onmessage?.({
			data: { type: "error", error: "Conversion failed" },
		} as MessageEvent);
		flush();

		expect(result.state().status).toBe("error");
		expect(result.state().error).toBe("Conversion failed");
	});

	it("should set error status when worker.onerror fires", () => {
		const { result } = renderHook(() => useImageConversion(() => fileData));

		workerInstances[0].onerror?.({
			message: "Worker script failed to load",
		} as ErrorEvent);
		flush();

		expect(result.state().status).toBe("error");
		expect(result.state().error).toBeTruthy();
	});

	it("should use a new worker after an unmount and remount", () => {
		const { cleanup } = renderHook(() => useImageConversion(() => fileData));

		// First mount: worker created, postMessage called
		expect(workerInstances).toHaveLength(1);
		expect(workerInstances[0].postMessage).toHaveBeenCalledWith(fileData);

		// Unmount
		cleanup();
		expect(workerInstances[0].terminate).toHaveBeenCalled();

		// Remount
		const { result: result2 } = renderHook(() =>
			useImageConversion(() => fileData),
		);

		// A new worker should be created (not reusing terminated one)
		expect(workerInstances.length).toBeGreaterThanOrEqual(2);
		const latestWorker = workerInstances[workerInstances.length - 1];
		expect(latestWorker.postMessage).toHaveBeenCalledWith(fileData);

		// Simulate success on the new worker
		const converted = new Uint8Array([0x52, 0x49, 0x46, 0x46]);
		latestWorker.onmessage?.({
			data: { type: "success", data: converted },
		} as MessageEvent);
		flush();

		expect(result2.state().status).toBe("converted");
		expect(result2.state().convertedData).toBe(converted);
	});

	it("should update progress when worker sends progress message", () => {
		const { result } = renderHook(() => useImageConversion(() => fileData));

		workerInstances[0].onmessage?.({
			data: { type: "progress", data: "Loading image" },
		} as MessageEvent);
		flush();

		expect(result.state().progress).toBe("Loading image");
	});

	it("should retry conversion when retry is called", () => {
		const { result } = renderHook(() => useImageConversion(() => fileData));

		// Simulate error
		workerInstances[0].onmessage?.({
			data: { type: "error", error: "Failed" },
		} as MessageEvent);
		flush();
		expect(result.state().status).toBe("error");

		// Retry should start over
		result.retry();
		flush();

		// After retry, the hook should have re-triggered conversion
		expect(result.state().status).toBe("converting");
	});
});
