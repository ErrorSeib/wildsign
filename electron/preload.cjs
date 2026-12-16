/**
 * Minimal desktop bridge: the renderer can ask the main process to focus the
 * native window on the first click or key. No game state or Node API is exposed.
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('wildsignDesktop', {
  focusWindow: () => ipcRenderer.send('window:focus'),
});
