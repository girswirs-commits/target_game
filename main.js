const { app, BrowserWindow } = require('electron');
const path = require('path');

/** Создаёт окно приложения и загружает игровую страницу. */
function createWindow() {
  const win = new BrowserWindow({
    width: 680,
    height: 520,
    minWidth: 500,
    minHeight: 450,
    title: 'Таймер-выживание',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.loadFile(path.join(__dirname, 'index.html'));
  win.setMenuBarVisibility(false);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
