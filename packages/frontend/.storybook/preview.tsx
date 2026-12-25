import type { Preview } from '@storybook/react';
import React from 'react';
import { ThemeProvider } from '../src/contexts/ThemeProvider';
import { LanguageProvider } from '../src/contexts/LanguageProvider';
import { MockThemeProvider } from '../src/__mocks__/mockContexts';
import '../src/index.css';

// Stories set `parameters.mockTheme` to pin a theme. It replaces ThemeProvider
// instead of nesting inside it, because both write data-theme on <html>.
const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  decorators: [
    (Story, { parameters: { mockTheme } }) => {
      const page = (
        <LanguageProvider>
          <div style={{
            // The fonts that #root and :lang() give the app, for every language at once.
            fontFamily: '"Noto Sans", "Noto Sans KR", "Noto Sans JP", "Noto Sans SC", sans-serif',
            minHeight: '100vh',
            padding: '1rem',
            backgroundColor: 'var(--bg-primary)',
            color: 'var(--text-primary)'
          }}>
            <Story />
          </div>
        </LanguageProvider>
      );
      return mockTheme ? (
        <MockThemeProvider {...mockTheme}>{page}</MockThemeProvider>
      ) : (
        <ThemeProvider>{page}</ThemeProvider>
      );
    },
  ],
};

export default preview;
