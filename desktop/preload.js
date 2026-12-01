'use strict';
// The only bridge between the page and the desktop shell: files the shell was asked to open.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  onOpenFile: cb => ipcRenderer.on('open-file', (e, name, bytes) => cb(name, bytes)),
  ready: () => ipcRenderer.send('ready'),
  capture: () => ipcRenderer.invoke('capture'), // a picture of the window, for the colour pipette
  paste: () => ipcRenderer.send('paste'), // Paste from the right-click menu of a text box
});
