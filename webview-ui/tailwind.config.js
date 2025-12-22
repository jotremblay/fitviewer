/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Map VS Code CSS variables to Tailwind colors
        vscode: {
          'bg': 'var(--vscode-editor-background)',
          'fg': 'var(--vscode-editor-foreground)',
          'border': 'var(--vscode-panel-border)',
          'input-bg': 'var(--vscode-input-background)',
          'input-fg': 'var(--vscode-input-foreground)',
          'button-bg': 'var(--vscode-button-background)',
          'button-fg': 'var(--vscode-button-foreground)',
          'button-hover': 'var(--vscode-button-hoverBackground)',
          'link': 'var(--vscode-textLink-foreground)',
          'error': 'var(--vscode-errorForeground)',
          'warning': 'var(--vscode-editorWarning-foreground)',
          'success': 'var(--vscode-testing-iconPassed)',
        },
      },
      backgroundColor: {
        'vscode-editor': 'var(--vscode-editor-background)',
        'vscode-sidebar': 'var(--vscode-sideBar-background)',
        'vscode-panel': 'var(--vscode-panel-background)',
      },
      textColor: {
        'vscode-editor': 'var(--vscode-editor-foreground)',
        'vscode-muted': 'var(--vscode-descriptionForeground)',
      },
      borderColor: {
        'vscode': 'var(--vscode-panel-border)',
      },
    },
  },
  plugins: [],
}
