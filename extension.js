const vscode = require('vscode');

const MELAS_THEMES = ['Melas', 'Melas (0^6)'];
const MELAS_ICON_THEME = 'melas-icons';

function activate(context) {
  let previousIconTheme = vscode.workspace.getConfiguration('workbench').get('iconTheme');

  // 1. Automatically sync icons when switching into or out of Melas
  const themeWatcher = vscode.workspace.onDidChangeConfiguration(async (e) => {
    if (e.affectsConfiguration('workbench.colorTheme')) {
      const config = vscode.workspace.getConfiguration('workbench');
      const currentTheme = config.get('colorTheme');
      const currentIcons = config.get('iconTheme');

      if (MELAS_THEMES.includes(currentTheme) && currentIcons !== MELAS_ICON_THEME) {
        previousIconTheme = currentIcons;
        await config.update('iconTheme', MELAS_ICON_THEME, vscode.ConfigurationTarget.Global);
      } else if (!MELAS_THEMES.includes(currentTheme) && currentIcons === MELAS_ICON_THEME) {
        await config.update('iconTheme', previousIconTheme, vscode.ConfigurationTarget.Global);
      }
    }
  });

  // 2. Manual command: "Melas: Toggle Icons"
  const toggleCommand = vscode.commands.registerCommand('melas.toggleIcons', async () => {
    const config = vscode.workspace.getConfiguration('workbench');
    const currentIcons = config.get('iconTheme');

    if (currentIcons === MELAS_ICON_THEME) {
      await config.update('iconTheme', previousIconTheme, vscode.ConfigurationTarget.Global);
    } else {
      previousIconTheme = currentIcons;
      await config.update('iconTheme', MELAS_ICON_THEME, vscode.ConfigurationTarget.Global);
    }
  });

  context.subscriptions.push(themeWatcher, toggleCommand);
}

function deactivate() {}

module.exports = { activate, deactivate };
