import { vi } from "vitest";
import type { ConversionState } from "../hooks/useImageConversion";

interface MockImageConversion extends ConversionState {
	retry: () => void;
	startConversion: () => void;
}

/**
 * Create a mock return value for useImageConversion hook
 */
export function createMockImageConversion({
	retry = vi.fn(),
	startConversion = vi.fn(),
	...state
}: Partial<MockImageConversion> = {}) {
	return {
		state: (): ConversionState => ({
			status: "idle",
			error: null,
			convertedData: null,
			convertedSize: 0,
			progress: "",
			...state,
		}),
		retry,
		startConversion,
	};
}
