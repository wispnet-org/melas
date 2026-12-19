const vscode = require('vscode');
const fs = require('fs');
const path = require('path');

const MELAS_THEMES = ['Melas', 'Melas (0^6)'];
const MELAS_ICON_THEME = 'melas-icons';

const VOID_CSS = `
body, code, pre, hr, table, th, td, blockquote, a, h1, h2, h3, h4, h5, h6, p, li, span, div {
  color: #000000 !important;
  background-color: #000000 !important;
  border-color: #000000 !important;
}
`;

function activate(context) {
  const wbConfig = vscode.workspace.getConfiguration('workbench');
  const termConfig = vscode.workspace.getConfiguration('terminal.integrated');
  const edConfig = vscode.workspace.getConfiguration('editor');
  const cssPath = path.join(context.extensionPath, 'markdown-void.css');

  let previousIconTheme = wbConfig.get('iconTheme');
  let previousContrast = termConfig.get('minimumContrastRatio');
  let previousColorDecorators = edConfig.get('colorDecorators');

  const applyMelas = async () => {
    const wb = vscode.workspace.getConfiguration('workbench');
    const term = vscode.workspace.getConfiguration('terminal.integrated');
    const ed = vscode.workspace.getConfiguration('editor');

    if (wb.get('iconTheme') !== MELAS_ICON_THEME) {
      previousIconTheme = wb.get('iconTheme');
      await wb.update('iconTheme', MELAS_ICON_THEME, vscode.ConfigurationTarget.Global);
    }
    if (term.get('minimumContrastRatio') !== 1) {
      previousContrast = term.get('minimumContrastRatio');
      await term.update('minimumContrastRatio', 1, vscode.ConfigurationTarget.Global);
    }
    if (ed.get('colorDecorators') !== false) {
      previousColorDecorators = ed.get('colorDecorators');
      await ed.update('colorDecorators', false, vscode.ConfigurationTarget.Global);
    }
    try { fs.writeFileSync(cssPath, VOID_CSS, 'utf8'); } catch {}
  };

  const restoreUser = async () => {
    const wb = vscode.workspace.getConfiguration('workbench');
    const term = vscode.workspace.getConfiguration('terminal.integrated');
    const ed = vscode.workspace.getConfiguration('editor');

    if (wb.get('iconTheme') === MELAS_ICON_THEME) {
      await wb.update('iconTheme', previousIconTheme, vscode.ConfigurationTarget.Global);
    }
    if (term.get('minimumContrastRatio') === 1) {
      await term.update('minimumContrastRatio', previousContrast, vscode.ConfigurationTarget.Global);
    }
    if (ed.get('colorDecorators') === false) {
      await ed.update('colorDecorators', previousColorDecorators, vscode.ConfigurationTarget.Global);
    }
    try { fs.writeFileSync(cssPath, '', 'utf8'); } catch {}
  };

  if (MELAS_THEMES.includes(wbConfig.get('colorTheme'))) {
    applyMelas();
  } else {
    try { fs.writeFileSync(cssPath, '', 'utf8'); } catch {}
  }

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
