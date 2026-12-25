import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "../test/utils";
import { ErrorBoundary } from "./ErrorBoundary";

describe("ErrorBoundary", () => {
	const logError = vi.spyOn(console, "error");

	beforeEach(() => {
		logError.mockImplementation(() => {});
	});
	afterEach(() => {
		logError.mockReset();
	});

	it("should render its children while nothing fails", () => {
		render(() => (
			<ErrorBoundary>
				<p>content</p>
			</ErrorBoundary>
		));

		expect(screen.getByText("content")).toBeInTheDocument();
	});

	it("should replace a failed child with a message in the page's language", () => {
		const Broken = () => {
			throw new Error("broken");
		};
		render(
			() => (
				<ErrorBoundary>
					<Broken />
				</ErrorBoundary>
			),
			{ language: "ko" },
		);

		expect(
			screen.getByRole("button", { name: "페이지 새로고침" }),
		).toBeInTheDocument();
		expect(logError).toHaveBeenCalledWith(
			"Error caught by boundary:",
			expect.objectContaining({ message: "broken" }),
		);
	});
});
