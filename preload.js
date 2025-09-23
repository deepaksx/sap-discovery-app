const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // File operations
  saveFile: (fileName, content, projectName) => ipcRenderer.invoke('save-file', fileName, content, projectName),
  saveFileDialog: (defaultName, content) => ipcRenderer.invoke('save-file-dialog', defaultName, content),
  readFile: (fileName, projectName) => ipcRenderer.invoke('read-file', fileName, projectName),
  deleteDataFiles: () => ipcRenderer.invoke('delete-data-files'),
  listProjectFiles: () => ipcRenderer.invoke('list-project-files'),
  
  // Configuration management
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  
  // AI API calls
  callAI: (provider, prompt, isJson, apiKey) => ipcRenderer.invoke('call-ai', provider, prompt, isJson, apiKey),
  
  // Menu event listeners
  onMenuNewProject: (callback) => ipcRenderer.on('menu-new-project', callback),
  onMenuOpenProject: (callback) => ipcRenderer.on('menu-open-project', callback),
  onMenuSaveProject: (callback) => ipcRenderer.on('menu-save-project', callback),
  onMenuSettings: (callback) => ipcRenderer.on('menu-settings', callback),
  
  // Remove listeners
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});