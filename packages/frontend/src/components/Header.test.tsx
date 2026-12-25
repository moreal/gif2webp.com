import { describe, it, expect } from "vitest";
import { render, screen } from "../test/utils";
import { Header } from "./Header";
import { LANGUAGE_CODES } from "../config/i18n";
import { translations } from "../config/translations";

// Regression test for a bug where the space between the plain title and the
// emphasized segment (`<EmphasisText>`) was a text node of its own, which the
// browser did not paint on the deployed site: the visible gap disappeared even
// though it was present in the DOM. The space has to stay part of the title's
// text node. Uses each language's actual titleJoiner rather than assuming a
// space — ja/zh join title and titleEmphasis with no space at all (see
// Header.tsx).
describe("Header", () => {
	it.each(
		LANGUAGE_CODES,
	)("joins title and titleEmphasis into one text node (%s)", (language) => {
		render(() => <Header />, { language });
		const { title, titleJoiner, titleEmphasis } = translations[language].header;

		const heading = screen.getByRole("heading", { level: 1 });
		const textNodes = Array.from(heading.childNodes).filter(
			(node) => node.nodeType === Node.TEXT_NODE && node.textContent !== "",
		);
		expect(textNodes.map((node) => node.textContent)).toEqual([
			`${title}${titleJoiner}`,
		]);
		expect(heading).toHaveTextContent(`${title}${titleJoiner}${titleEmphasis}`);
	});

	it("keeps a plain space before the emphasized segment", () => {
		render(() => <Header />, { language: "en" });

		expect(screen.getByRole("heading").firstChild?.textContent).toMatch(
			/WebP $/,
		);
	});
});
