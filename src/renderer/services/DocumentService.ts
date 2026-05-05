import { saveAs } from 'file-saver';
import { Document as DocxDocument, Packer, Paragraph, TextRun } from 'docx';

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
  private convertToRTF(content: string): string {
    // Convert HTML content to RTF format
    let rtf = '{\\rtf1\\ansi\\deff0';
    rtf += '{\\fonttbl{\\f0 Times New Roman;}}';
    rtf += '\\f0\\fs24 ';
    
    // Simple conversion - strip HTML tags and convert to RTF
    const plainText = content.replace(/<[^>]*>/g, '');
    rtf += plainText.replace(/\n/g, '\\par ');
    
    rtf += '}';
    return rtf;
  }

  async saveToFile(document: Document, filePath: string): Promise<void> {
    try {
      const isDocFile = filePath.endsWith('.doc');
      
      if (isDocFile) {
        // Save as RTF format (Microsoft Word compatible)
        const content = document.content || '';
        const rtfContent = this.convertToRTF(content);
        
        if (typeof window !== 'undefined' && window.electronAPI) {
          // In Electron environment - save as RTF
          await window.electronAPI.saveFile(filePath, rtfContent, 'utf8');
        } else {
          // In browser environment
          const blob = new Blob([rtfContent], { type: 'application/rtf' });
          saveAs(blob, filePath);
        }
      } else {
        // Save as JSON (native format)
        const documentData = {
          ...document,
          lastModified: document.lastModified.toISOString(),
        };
        
        const content = JSON.stringify(documentData, null, 2);
        
        if (typeof window !== 'undefined' && window.electronAPI) {
          // In Electron environment - use the proper API
          await window.electronAPI.saveFile(filePath, content);
        } else {
          // In browser environment
          const blob = new Blob([content], { type: 'application/json' });
          saveAs(blob, filePath);
        }
      }
    } catch (error) {
      throw new Error(`Failed to save document: ${error}`);
    }
  }

  async loadFromFile(filePath: string): Promise<Document> {
    try {
      let content: string;
      let isDocFile = filePath.endsWith('.doc');
      
      if (typeof window !== 'undefined' && window.electronAPI) {
        // In Electron environment
        const fs = require('fs').promises;
        content = await fs.readFile(filePath, 'utf8');
      } else {
        // In browser environment (for development)
        const response = await fetch(filePath);
        content = await response.text();
      }
      
      if (isDocFile) {
        // Load .doc file (RTF format)
        const plainText = this.convertRTFToText(content);
        const fileName = filePath.split('/').pop()?.replace('.doc', '') || 'Untitled Document';
        return {
          id: Date.now().toString(),
          title: fileName,
          content: plainText,
          lastModified: new Date(),
          collaborators: []
        };
      } else {
        // Load JSON file
        const documentData = JSON.parse(content);
        return {
          ...documentData,
          lastModified: new Date(documentData.lastModified),
        };
      }
    } catch (error) {
      throw new Error(`Failed to load document: ${error}`);
    }
  }

  private convertRTFToText(rtfContent: string): string {
    // Simple RTF to text conversion
    try {
      // Remove RTF header and formatting
      let text = rtfContent.replace(/{\\rtf1[^{]*}/, '');
      text = text.replace(/\\[a-z]+\d*/g, '');
      text = text.replace(/[{}]/g, '');
      text = text.replace(/\\par/g, '\n');
      text = text.trim();
      return text;
    } catch {
      // Fallback: return original content if RTF parsing fails
      return rtfContent;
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
