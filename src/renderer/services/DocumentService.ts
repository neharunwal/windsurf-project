import { saveAs } from 'file-saver';

export interface Collaborator {
  id: string;
  name: string;
  status: 'online' | 'offline';
  cursor?: {
    position: number;
    selection?: { start: number; end: number };
  };
}

export interface Document {
  id: string;
  title: string;
  content: string;
  lastModified: Date;
  collaborators: Collaborator[];
}

export class DocumentService {
  async saveToFile(document: Document, filePath: string): Promise<void> {
    try {
      const documentData = {
        ...document,
        lastModified: document.lastModified.toISOString(),
      };
      
      const content = JSON.stringify(documentData, null, 2);
      
      if (typeof window !== 'undefined' && window.electronAPI) {
        // In Electron environment
        const fs = require('fs').promises;
        await fs.writeFile(filePath, content, 'utf8');
      } else {
        // In browser environment
        const blob = new Blob([content], { type: 'application/json' });
        saveAs(blob, filePath);
      }
    } catch (error) {
      throw new Error(`Failed to save document: ${error}`);
    }
  }

  async loadFromFile(filePath: string): Promise<Document> {
    try {
      let content: string;
      
      if (typeof window !== 'undefined' && window.electronAPI) {
        // In Electron environment
        const fs = require('fs').promises;
        content = await fs.readFile(filePath, 'utf8');
      } else {
        // In browser environment (for development)
        const response = await fetch(filePath);
        content = await response.text();
      }
      
      const documentData = JSON.parse(content);
      
      return {
        ...documentData,
        lastModified: new Date(documentData.lastModified),
      };
    } catch (error) {
      throw new Error(`Failed to load document: ${error}`);
    }
  }

  async exportAsText(document: Document, filePath: string): Promise<void> {
    try {
      const plainText = this.htmlToPlainText(document.content);
      
      if (typeof window !== 'undefined' && window.electronAPI) {
        const fs = require('fs').promises;
        await fs.writeFile(filePath, plainText, 'utf8');
      } else {
        const blob = new Blob([plainText], { type: 'text/plain' });
        saveAs(blob, filePath);
      }
    } catch (error) {
      throw new Error(`Failed to export as text: ${error}`);
    }
  }

  private htmlToPlainText(html: string): string {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  }

  createNewDocument(title?: string): Document {
    return {
      id: Date.now().toString(),
      title: title || 'Untitled Document',
      content: '',
      lastModified: new Date(),
      collaborators: [],
    };
  }

  updateDocument(document: Document, updates: Partial<Document>): Document {
    return {
      ...document,
      ...updates,
      lastModified: new Date(),
    };
  }

  addCollaborator(document: Document, collaborator: Collaborator): Document {
    const existingIndex = document.collaborators.findIndex(c => c.id === collaborator.id);
    
    if (existingIndex >= 0) {
      // Update existing collaborator
      const updatedCollaborators = [...document.collaborators];
      updatedCollaborators[existingIndex] = collaborator;
      return {
        ...document,
        collaborators: updatedCollaborators,
        lastModified: new Date(),
      };
    } else {
      // Add new collaborator
      return {
        ...document,
        collaborators: [...document.collaborators, collaborator],
        lastModified: new Date(),
      };
    }
  }

  removeCollaborator(document: Document, collaboratorId: string): Document {
    return {
      ...document,
      collaborators: document.collaborators.filter(c => c.id !== collaboratorId),
      lastModified: new Date(),
    };
  }
}
