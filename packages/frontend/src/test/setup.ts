import "@testing-library/jest-dom/vitest";
import { flush } from "solid-js";
import { configure } from "@solidjs/testing-library";
import { vi } from "vitest";

// Solid applies updates in a microtask. Flushing after each simulated event
// lets tests assert on the result right away.
configure({
	eventWrapper: (dispatchEvent) => {
		const result = dispatchEvent();
		flush();
		return result;
	},
});

// Mock URL.createObjectURL and URL.revokeObjectURL
globalThis.URL.createObjectURL = vi.fn(() => "mock-object-url");
globalThis.URL.revokeObjectURL = vi.fn();

// Mock Worker constructor
globalThis.Worker = vi.fn().mockImplementation(function () {
	return {
		postMessage: vi.fn(),
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
		terminate: vi.fn(),
		onmessage: null,
		onerror: null,
	};
}) as unknown as typeof Worker;
