import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { ThemeToggle } from "./ThemeToggle";

const meta = {
	title: "UI/ThemeToggle",
	component: ThemeToggle,
	parameters: {
		layout: "centered",
	},
	tags: ["autodocs"],
} satisfies Meta<typeof ThemeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

// 기본 상태 - 글로벌 decorator 사용
export const Default: Story = {
	parameters: {
		docs: {
			description: {
				story:
					"Theme toggle button that cycles through light/dark modes. Click to toggle theme.",
			},
		},
	},
};

// Light 테마 상태
export const LightTheme: Story = {
	parameters: {
		mockTheme: { theme: "light", themeSource: "user" },
		docs: {
			description: {
				story: "Theme toggle in light mode showing sun icon",
			},
		},
	},
};

// Dark 테마 상태
export const DarkTheme: Story = {
	parameters: {
		mockTheme: { theme: "dark", themeSource: "user" },
		docs: {
			description: {
				story: "Theme toggle in dark mode showing moon icon",
			},
		},
	},
};

// System 테마 상태 (Light)
export const WithSystemPreference: Story = {
	parameters: {
		mockTheme: { theme: "light", themeSource: "system" },
		docs: {
			description: {
				story:
					'When using system theme preference, displays "(System)" label with light theme',
			},
		},
	},
};

// System 테마 상태 (Dark) - 신규 추가
export const DarkWithSystemPreference: Story = {
	parameters: {
		mockTheme: { theme: "dark", themeSource: "system" },
		docs: {
			description: {
				story: "Dark theme with system preference indicator",
			},
		},
	},
};
