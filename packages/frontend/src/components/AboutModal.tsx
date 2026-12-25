import { Dialog } from "@kobalte/core/dialog";
import { For } from "solid-js";
import { useLanguage } from "../hooks/useLanguage";

interface AboutModalProps {
	isOpen: boolean;
	onClose: () => void;
}

function AboutModal(props: AboutModalProps) {
	const { t } = useLanguage();
	const aboutContent = () => t("footer.aboutContent") as unknown as string[];

	return (
		<Dialog
			open={props.isOpen}
			onOpenChange={(open) => !open && props.onClose()}
		>
			<Dialog.Portal>
				<Dialog.Overlay
					class="modal-backdrop"
					style={{
						position: "fixed",
						top: 0,
						left: 0,
						right: 0,
						bottom: 0,
						"background-color": "rgba(0, 0, 0, 0.7)",
						"z-index": "var(--z-index-backdrop)",
					}}
				/>
				<Dialog.Content
					class="modal-popup"
					style={{
						position: "fixed",
						top: "50%",
						left: "50%",
						transform: "translate(-50%, -50%)",
						"background-color": "var(--bg-primary)",
						color: "var(--text-primary)",
						padding: "1.5rem",
						"border-radius": "8px",
						"max-width": "90vw",
						width: "600px",
						"max-height": "90vh",
						overflow: "auto",
						"z-index": "var(--z-index-modal)",
						margin: "10px",
					}}
				>
					<Dialog.CloseButton
						aria-label={t("common.close")}
						class="modal-close-button"
						style={{
							position: "absolute",
							top: "14px",
							right: "14px",
							background: "none",
							border: "none",
							color: "var(--text-primary)",
							"font-size": "24px",
							cursor: "pointer",
							width: "36px",
							height: "36px",
							display: "flex",
							"align-items": "center",
							"justify-content": "center",
							"touch-action": "manipulation",
						}}
					>
						×
					</Dialog.CloseButton>
					<Dialog.Title
						style={{
							"margin-top": 0,
							color: "var(--text-primary)",
							"font-size": "clamp(20px, 5vw, 24px)",
						}}
					>
						{t("footer.aboutTitle")}
					</Dialog.Title>
					{/* Renders as a div: it defaults to a <p>, but the content below
					    is itself one <p> per paragraph, and <p> cannot contain <p>
					    (the nested tag would auto-close the outer one). */}
					<Dialog.Description as="div">
						<For each={aboutContent()}>
							{(paragraph) => (
								<p
									style={{
										"line-height": "1.6",
										color: "var(--text-primary)",
										"font-size": "clamp(14px, 4vw, 16px)",
									}}
								>
									{paragraph}
								</p>
							)}
						</For>
					</Dialog.Description>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog>
	);
}

export default AboutModal;
