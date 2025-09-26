const { app, BrowserWindow } = require('electron');
const path = require('path');
const expressApp = require('./server'); // server.js deve esportare `app`

let serverStarted = false;

function createMainWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    show: false, // mostra dopo caricamento
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadURL('http://localhost:3000');

  win.once('ready-to-show', () => {
    win.show();
  });
}

// (opzionale) Splash screen iniziale
function showSplash() {
  const splash = new BrowserWindow({
    width: 400,
    height: 300,
    frame: false,
    transparent: true,
    alwaysOnTop: true
  });

  splash.loadFile('splash.html');

  setTimeout(() => {
    splash.close();
    createMainWindow();
  }, 3000);
}

app.whenReady().then(() => {
  if (!serverStarted) {
    expressApp.listen(3000, () => {
      console.log('🌐 Server Express avviato su porta 3000');
      serverStarted = true;
      showSplash(); // oppure createMainWindow() se non usi splash
    });
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});