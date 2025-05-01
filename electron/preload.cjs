
const { contextBridge, ipcRenderer } = require('electron');

// Expõe APIs seguras do electron para o renderer process
contextBridge.exposeInMainWorld('electron', {
  isElectron: true,
  getAppVersion: () => process.env.npm_package_version,
  platform: process.platform,
  // Adicionar funções adicionais conforme necessário
});

// Expor o estado de conectividade
contextBridge.exposeInMainWorld('connectivity', {
  checkOnline: () => navigator.onLine
});
