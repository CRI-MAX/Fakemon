const { app, BrowserWindow } = require('electron');
const path = require('path');
const { fork } = require('child_process');

let splash;
let mainWindow;

function createWindow() {
  // Avvia il server Express in background
  fork(path.join(__dirname, 'server.js'));

  splash = new BrowserWindow({
    width: 400,
    height: 300,
    frame: false,
    alwaysOnTop: true,
    transparent: true,
    center: true,
    resizable: false,
    show: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  splash.loadFile(path.join(__dirname, 'public', 'splash.html'));

  setTimeout(() => {
    mainWindow = new BrowserWindow({
      width: 1000,
      height: 800,
      title: "Fakemons Lab's",
      icon: path.join(__dirname, 'assets', 'icon.ico'),
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false
      }
    });

    mainWindow.loadURL('http://localhost:3000');
    splash.close();
  }, 3000);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});