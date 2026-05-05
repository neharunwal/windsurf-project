import { contextBridge, ipcRenderer } from 'electron';

export interface ElectronAPI {
  onMenuAction: (callback: (action: string, data?: any) => void) => void;
  showSaveDialog: (documentTitle?: string) => Promise<Electron.SaveDialogReturnValue>;
  showExportDialog: (format: string) => Promise<Electron.SaveDialogReturnValue>;
  showOpenDialog: () => Promise<Electron.OpenDialogReturnValue>;
  saveFile: (filePath: string, content: string, encoding?: string) => Promise<void>;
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
  
  showSaveDialog: (documentTitle?: string) => ipcRenderer.invoke('show-save-dialog', documentTitle),
  showExportDialog: (format) => ipcRenderer.invoke('show-export-dialog', format),
  showOpenDialog: () => ipcRenderer.invoke('show-open-dialog'),
  saveFile: (filePath, content, encoding = 'utf8') => ipcRenderer.invoke('save-file', filePath, content, encoding),
  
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
