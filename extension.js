const vscode = require('vscode');

const MELAS_THEMES = ['Melas', 'Melas (0^6)'];
const MELAS_ICON_THEME = 'melas-icons';

function activate(context) {
  const wbConfig = vscode.workspace.getConfiguration('workbench');
  const termConfig = vscode.workspace.getConfiguration('terminal.integrated');

  let previousIconTheme = wbConfig.get('iconTheme');
  let previousContrast = termConfig.get('minimumContrastRatio');

  const applyMelas = async () => {
    const wb = vscode.workspace.getConfiguration('workbench');
    const term = vscode.workspace.getConfiguration('terminal.integrated');

    if (wb.get('iconTheme') !== MELAS_ICON_THEME) {
      previousIconTheme = wb.get('iconTheme');
      await wb.update('iconTheme', MELAS_ICON_THEME, vscode.ConfigurationTarget.Global);
    }
    if (term.get('minimumContrastRatio') !== 1) {
      previousContrast = term.get('minimumContrastRatio');
      await term.update('minimumContrastRatio', 1, vscode.ConfigurationTarget.Global);
    }
  };

  const restoreUser = async () => {
    const wb = vscode.workspace.getConfiguration('workbench');
    const term = vscode.workspace.getConfiguration('terminal.integrated');

    if (wb.get('iconTheme') === MELAS_ICON_THEME) {
      await wb.update('iconTheme', previousIconTheme, vscode.ConfigurationTarget.Global);
    }
    if (term.get('minimumContrastRatio') === 1) {
      await term.update('minimumContrastRatio', previousContrast, vscode.ConfigurationTarget.Global);
    }
  };

  // Run immediately on startup if Melas is already active
  if (MELAS_THEMES.includes(wbConfig.get('colorTheme'))) {
    applyMelas();
  }

  // Sync automatically whenever the user changes themes
  const themeWatcher = vscode.workspace.onDidChangeConfiguration(async (e) => {
    if (e.affectsConfiguration('workbench.colorTheme')) {
      const currentTheme = vscode.workspace.getConfiguration('workbench').get('colorTheme');
      if (MELAS_THEMES.includes(currentTheme)) {
        await applyMelas();
      } else {
        await restoreUser();
      }
    }
  });

  // Manual toggle command
  const toggleCommand = vscode.commands.registerCommand('melas.toggleIcons', async () => {
    const wb = vscode.workspace.getConfiguration('workbench');
    if (wb.get('iconTheme') === MELAS_ICON_THEME) {
      await restoreUser();
    } else {
      await applyMelas();
    }
  });

  context.subscriptions.push(themeWatcher, toggleCommand);
}

function deactivate() {}

module.exports = { activate, deactivate };
