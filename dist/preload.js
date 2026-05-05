"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const electronAPI = {
    onMenuAction: (callback) => {
        const listeners = [
            electron_1.ipcRenderer.on('menu-new-document', () => callback('new-document')),
            electron_1.ipcRenderer.on('menu-open-file', (_, filePath) => callback('open-file', filePath)),
            electron_1.ipcRenderer.on('menu-save', () => callback('save')),
            electron_1.ipcRenderer.on('menu-save-as', () => callback('save-as')),
            electron_1.ipcRenderer.on('menu-export-pdf', () => callback('export-pdf')),
            electron_1.ipcRenderer.on('menu-export-docx', () => callback('export-docx')),
        ];
    },
    showSaveDialog: (documentTitle) => electron_1.ipcRenderer.invoke('show-save-dialog', documentTitle),
    showExportDialog: (format) => electron_1.ipcRenderer.invoke('show-export-dialog', format),
    showOpenDialog: () => electron_1.ipcRenderer.invoke('show-open-dialog'),
    saveFile: (filePath, content, encoding = 'utf8') => electron_1.ipcRenderer.invoke('save-file', filePath, content, encoding),
    removeMenuListener: (callback) => {
        electron_1.ipcRenderer.removeAllListeners('menu-new-document');
        electron_1.ipcRenderer.removeAllListeners('menu-open-file');
        electron_1.ipcRenderer.removeAllListeners('menu-save');
        electron_1.ipcRenderer.removeAllListeners('menu-save-as');
        electron_1.ipcRenderer.removeAllListeners('menu-export-pdf');
        electron_1.ipcRenderer.removeAllListeners('menu-export-docx');
    },
};
electron_1.contextBridge.exposeInMainWorld('electronAPI', electronAPI);
