import { createSignal } from "solid-js";
import { Dropzone, type LoadedFile } from "../components/Dropzone";
import { FileList } from "../components/FileList";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { config } from "../config/conversion";

function Main() {
	const [files, setFiles] = createSignal<LoadedFile[]>([]);

	const handleUpload = async (uploadedFiles: LoadedFile[]) => {
		const validFiles = uploadedFiles.filter(
			(f) => f.size <= config.MAX_FILE_SIZE,
		);
		setFiles((prevFiles) => [...prevFiles, ...validFiles]);
	};

	const handleDelete = (index: number) => {
		setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
	};

	return (
		<ErrorBoundary>
			<div
				style={{
					height: "100%",
					display: "flex",
					"flex-direction": "column",
				}}
			>
				<div
					style={{
						flex: 1,
						display: "flex",
						"flex-direction": "column",
						"align-items": "center",
						"justify-content": "center",
						width: "100%",
						"box-sizing": "border-box",
					}}
				>
					<Header />
					<main
						style={{
							display: "flex",
							"flex-direction": "column",
							"align-items": "center",
							"justify-content": "center",
							"min-height": 0,
							padding: "1rem",
							width: "100%",
							"box-sizing": "border-box",
						}}
					>
						<div
							style={{
								display: "flex",
								"flex-direction": "column",
								"align-items": "center",
								gap: "2rem",
								width: "100%",
								"max-width": "1200px",
								"box-sizing": "border-box",
							}}
						>
							<Dropzone onUpload={handleUpload} />
							<div style={{ width: "100%" }}>
								<FileList files={files()} onDelete={handleDelete} />
							</div>
						</div>
					</main>
				</div>
				<Footer />
			</div>
		</ErrorBoundary>
	);
}

export default Main;
