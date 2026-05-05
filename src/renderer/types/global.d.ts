interface ElectronAPI {
  onMenuAction: (callback: (action: string, data?: any) => void) => void;
  showSaveDialog: () => Promise<Electron.SaveDialogReturnValue>;
  showExportDialog: (format: string) => Promise<Electron.SaveDialogReturnValue>;
  removeMenuAction: (callback: (action: string, data?: any) => void) => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
