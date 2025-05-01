
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const url = require('url');

// Mantenha uma referência global do objeto da janela
let mainWindow;

function createWindow() {
  // Crie a janela do navegador
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    title: "Constro Shop Manager",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs')
    }
  });

  // Determina se estamos em desenvolvimento ou produção
  const isDev = process.env.NODE_ENV === 'development';

  if (isDev) {
    // Em desenvolvimento, carrega do servidor de desenvolvimento Vite
    mainWindow.loadURL('http://localhost:8080');
    // Abre as DevTools automaticamente
    mainWindow.webContents.openDevTools();
  } else {
    // Em produção, carrega o arquivo HTML construído
    mainWindow.loadURL(url.format({
      pathname: path.join(__dirname, '../dist/index.html'),
      protocol: 'file:',
      slashes: true
    }));
  }

  // Emitido quando a janela é fechada
  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

// Este método será chamado quando o Electron terminar de inicializar
app.whenReady().then(createWindow);

// Saia quando todas as janelas estiverem fechadas
app.on('window-all-closed', function () {
  // No macOS é comum para aplicativos e sua barra de menu 
  // permanecerem ativos até que o usuário explicitamente encerre com Cmd + Q
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', function () {
  // No macOS é comum recriar uma janela no aplicativo quando o
  // ícone da doca é clicado e não há outras janelas abertas.
  if (mainWindow === null) createWindow();
});
