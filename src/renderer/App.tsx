import React, { useState, useEffect, useCallback } from 'react';
import Toolbar from './components/Toolbar';
import Editor from './components/Editor';
import StatusBar from './components/StatusBar';
import CollaborationPanel from './components/CollaborationPanel';
import { Document, DocumentService } from './services/DocumentService';
import { ExportService } from './services/ExportService';
import './App.css';

const App: React.FC = () => {
  const [document, setDocument] = useState<Document>({
    id: '',
    title: 'Untitled Document',
    content: '',
    lastModified: new Date(),
    collaborators: [],
  });
  
  const [isCollaborationMode, setIsCollaborationMode] = useState(false);
  const [currentFilePath, setCurrentFilePath] = useState<string | null>(null);
  const [isModified, setIsModified] = useState(false);

  const documentService = new DocumentService();
  const exportService = new ExportService();

  const handleNewDocument = async () => {
    if (isModified) {
      const shouldSave = window.confirm('Do you want to save the current document?');
      if (shouldSave) {
        await handleSave();
      }
    }
    setDocument({
      id: Date.now().toString(),
      title: 'Untitled Document',
      content: '',
      lastModified: new Date(),
      collaborators: [],
    });
    setCurrentFilePath(null);
    setIsModified(false);
  };

  const handleOpenDocument = async () => {
    // This will trigger the file open dialog
    if (window.electronAPI) {
      // The menu action will handle this
    }
  };

  const handleSaveDocument = async () => {
    await handleSave();
  };

  const handleFontFamilyChange = (font: string) => {
    // This will be implemented to change the font in the editor
    console.log('Font family changed to:', font);
  };

  const handleFontSizeChange = (size: string) => {
    // This will be implemented to change the font size in the editor
    console.log('Font size changed to:', size);
  };

  const handleMenuAction = useCallback(async (action: string, data?: any) => {
    switch (action) {
      case 'new-document':
        await handleNewDocument();
        break;

      case 'open-file':
        if (data) {
          try {
            const loadedDocument = await documentService.loadFromFile(data);
            setDocument(loadedDocument);
            setCurrentFilePath(data);
            setIsModified(false);
          } catch (error) {
            console.error('Failed to load document:', error);
            alert('Failed to load document');
          }
        }
        break;

      case 'save':
        await handleSave();
        break;

      case 'save-as':
        await handleSaveAs();
        break;

      case 'export-pdf':
        await handleExport('pdf');
        break;

      case 'export-docx':
        await handleExport('docx');
        break;
    }
  }, [isModified, currentFilePath]);

  const handleSave = async () => {
    try {
      if (currentFilePath) {
        await documentService.saveToFile(document, currentFilePath);
        alert(`Document saved to: ${currentFilePath}`);
      } else {
        await handleSaveAs();
      }
      setIsModified(false);
    } catch (error) {
      console.error('Failed to save document:', error);
      alert('Failed to save document');
    }
  };

  const handleSaveAs = async () => {
    try {
      const result = await window.electronAPI.showSaveDialog();
      if (!result.canceled && result.filePath) {
        await documentService.saveToFile(document, result.filePath);
        setCurrentFilePath(result.filePath);
        setIsModified(false);
      }
    } catch (error) {
      console.error('Failed to save document:', error);
      alert('Failed to save document');
    }
  };

  const handleExport = async (format: 'pdf' | 'docx') => {
    try {
      const result = await window.electronAPI.showExportDialog(format);
      if (!result.canceled && result.filePath) {
        await exportService.export(document, result.filePath, format);
      }
    } catch (error) {
      console.error(`Failed to export as ${format}:`, error);
      alert(`Failed to export as ${format}`);
    }
  };

  const handleContentChange = (content: string) => {
    setDocument(prev => ({
      ...prev,
      content,
      lastModified: new Date(),
    }));
    setIsModified(true);
  };

  const handleTitleChange = (title: string) => {
    setDocument(prev => ({
      ...prev,
      title,
      lastModified: new Date(),
    }));
    setIsModified(true);
  };

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.onMenuAction(handleMenuAction);
      
      return () => {
        window.electronAPI.removeMenuAction(handleMenuAction);
      };
    }
  }, []);

  return (
    <div className="app">
      <Toolbar
        document={document}
        onTitleChange={handleTitleChange}
        onToggleCollaboration={() => setIsCollaborationMode(!isCollaborationMode)}
        isCollaborationMode={isCollaborationMode}
        onNewDocument={handleNewDocument}
        onOpenDocument={handleOpenDocument}
        onSaveDocument={handleSaveDocument}
        onFontFamilyChange={handleFontFamilyChange}
        onFontSizeChange={handleFontSizeChange}
      />
      
      <div className="main-content">
        <div className="editor-container">
          <Editor
            content={document.content}
            onChange={handleContentChange}
          />
        </div>
        
        {isCollaborationMode && (
          <CollaborationPanel
            documentId={document.id}
            collaborators={document.collaborators}
          />
        )}
      </div>
      
      <StatusBar
        document={document}
        isModified={isModified}
        currentFilePath={currentFilePath}
      />
    </div>
  );
};

export default App;
