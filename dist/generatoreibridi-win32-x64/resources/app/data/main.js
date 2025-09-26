const { app, BrowserWindow } = require('electron');
const path = require('path');
const expressApp = require('./server'); // Assicurati che server.js esporti `app`

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    webPreferences: {
      nodeIntegration: false
    }
  });

  win.loadURL('http://localhost:3000');
}

app.whenReady().then(() => {
  expressApp.listen(3000, () => {
    console.log('🌐 Server avviato su porta 3000');
    createWindow();
  });
});