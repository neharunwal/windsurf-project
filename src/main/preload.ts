import { contextBridge, ipcRenderer } from 'electron';

export interface ElectronAPI {
  onMenuAction: (callback: (action: string, data?: any) => void) => void;
  showSaveDialog: () => Promise<Electron.SaveDialogReturnValue>;
  showExportDialog: (format: string) => Promise<Electron.SaveDialogReturnValue>;
  removeMenuListener: (callback: (action: string, data?: any) => void) => void;
}

const electronAPI: ElectronAPI = {
  onMenuAction: (callback) => {
    const listeners = [
      ipcRenderer.on('menu-new-document', () => callback('new-document')),
      ipcRenderer.on('menu-open-file', (_, filePath) => callback('open-file', filePath)),
      ipcRenderer.on('menu-save', () => callback('save')),
      ipcRenderer.on('menu-save-as', () => callback('save-as')),
      ipcRenderer.on('menu-export-pdf', () => callback('export-pdf')),
      ipcRenderer.on('menu-export-docx', () => callback('export-docx')),
    ];
  },
  
  showSaveDialog: () => ipcRenderer.invoke('show-save-dialog'),
  showExportDialog: (format) => ipcRenderer.invoke('show-export-dialog', format),
  
  removeMenuListener: (callback) => {
    ipcRenderer.removeAllListeners('menu-new-document');
    ipcRenderer.removeAllListeners('menu-open-file');
    ipcRenderer.removeAllListeners('menu-save');
    ipcRenderer.removeAllListeners('menu-save-as');
    ipcRenderer.removeAllListeners('menu-export-pdf');
    ipcRenderer.removeAllListeners('menu-export-docx');
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
