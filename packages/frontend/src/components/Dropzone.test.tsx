import { describe, expect, it, vi } from "vitest";
import { fireEvent } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { render, screen } from "../test/utils";
import { config } from "../config/conversion";
import { Dropzone, type LoadedFile } from "./Dropzone";

const gif = (name: string) => new File(["GIF89a"], name, { type: "image/gif" });

function setUp() {
	const onUpload = vi.fn<(files: LoadedFile[]) => Promise<void>>(
		async () => {},
	);
	const { container } = render(() => <Dropzone onUpload={onUpload} />);
	const input = container.querySelector<HTMLInputElement>("input")!;
	const pick = (...files: File[]) =>
		userEvent.upload(input, files, { applyAccept: false });

	return { onUpload, input, pick, root: screen.getByRole("presentation") };
}

const uploadedNames = (onUpload: ReturnType<typeof setUp>["onUpload"]) =>
	onUpload.mock.calls.map(([files]) => files.map(({ file }) => file.name));

describe("Dropzone", () => {
	it("should load picked GIF files", async () => {
		const { onUpload, pick } = setUp();
		await pick(gif("a.gif"), gif("b.gif"));

		await vi.waitFor(() =>
			expect(uploadedNames(onUpload)).toEqual([["a.gif", "b.gif"]]),
		);
	});

	it("should accept a GIF without a type by its extension", async () => {
		const { onUpload, pick } = setUp();
		await pick(new File(["GIF89a"], "UPPER.GIF"));

		await vi.waitFor(() =>
			expect(uploadedNames(onUpload)).toEqual([["UPPER.GIF"]]),
		);
	});

	it("should reject the whole selection if one file is not a GIF", async () => {
		const { onUpload, pick } = setUp();
		await pick(gif("a.gif"), new File(["png"], "b.png", { type: "image/png" }));

		expect(
			await screen.findByText("Please upload GIF files only"),
		).toBeInTheDocument();
		expect(onUpload).not.toHaveBeenCalled();
	});

	it("should reject a file over the size limit", async () => {
		const { onUpload, pick } = setUp();
		const huge = gif("huge.gif");
		Object.defineProperty(huge, "size", { value: config.MAX_FILE_SIZE + 1 });
		await pick(huge);

		expect(
			await screen.findByText("File size exceeds the limit (200MB)"),
		).toBeInTheDocument();
		expect(onUpload).not.toHaveBeenCalled();
	});

	it("should open the file dialog once per click, Enter or Space", async () => {
		const { input, root } = setUp();
		const openDialog = vi.spyOn(input, "click");
		const user = userEvent.setup();

		await user.click(root);
		expect(openDialog).toHaveBeenCalledTimes(1);

		root.focus();
		await user.keyboard("{Enter}");
		await user.keyboard(" ");
		expect(openDialog).toHaveBeenCalledTimes(3);
	});

	it("should ignore dragged content that is not a file", () => {
		const { root } = setUp();
		fireEvent.dragEnter(root, { dataTransfer: { types: ["text/plain"] } });
		expect(screen.queryByText("Drop GIF files here...")).toBeNull();

		fireEvent.dragEnter(root, { dataTransfer: { types: ["Files"] } });
		expect(screen.getByText("Drop GIF files here...")).toBeInTheDocument();
	});
});
