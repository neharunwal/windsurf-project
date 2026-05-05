import jsPDF from 'jspdf';
import { saveAs } from 'file-saver';
import { Document } from './DocumentService';

export class ExportService {
  async export(document: Document, filePath: string, format: 'pdf' | 'docx'): Promise<void> {
    switch (format) {
      case 'pdf':
        await this.exportAsPDF(document, filePath);
        break;
      case 'docx':
        await this.exportAsDOCX(document, filePath);
        break;
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  private async exportAsPDF(document: Document, filePath: string): Promise<void> {
    try {
      const pdf = new jsPDF();
      
      // Set up the document
      pdf.setFontSize(16);
      pdf.text(document.title, 20, 20);
      
      pdf.setFontSize(12);
      const plainText = this.htmlToPlainText(document.content);
      const lines = pdf.splitTextToSize(plainText, 170);
      
      let yPosition = 40;
      lines.forEach((line: string) => {
        if (yPosition > 280) {
          pdf.addPage();
          yPosition = 20;
        }
        pdf.text(line, 20, yPosition);
        yPosition += 7;
      });
      
      // Save the PDF
      if (typeof window !== 'undefined' && window.electronAPI) {
        // In Electron environment
        const pdfBytes = pdf.output('arraybuffer');
        const fs = require('fs').promises;
        await fs.writeFile(filePath, new Uint8Array(pdfBytes));
      } else {
        // In browser environment
        pdf.save(filePath);
      }
    } catch (error) {
      throw new Error(`Failed to export PDF: ${error}`);
    }
  }

  private async exportAsDOCX(document: Document, filePath: string): Promise<void> {
    try {
      // Note: This is a simplified implementation
      // In a real application, you would use a proper DOCX library
      const plainText = this.htmlToPlainText(document.content);
      
      const docContent = `Document Title: ${document.title}\n\n${plainText}`;
      
      if (typeof window !== 'undefined' && window.electronAPI) {
        // In Electron environment
        const fs = require('fs').promises;
        await fs.writeFile(filePath, docContent, 'utf8');
      } else {
        // In browser environment
        const blob = new Blob([docContent], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        saveAs(blob, filePath);
      }
    } catch (error) {
      throw new Error(`Failed to export DOCX: ${error}`);
    }
  }

  private htmlToPlainText(html: string): string {
    if (typeof document === 'undefined') {
      // Server-side or non-browser environment
      return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
    }
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  }

  async exportAsMarkdown(document: Document, filePath: string): Promise<void> {
    try {
      const markdown = this.htmlToMarkdown(document.content);
      const content = `# ${document.title}\n\n${markdown}`;
      
      if (typeof window !== 'undefined' && window.electronAPI) {
        const fs = require('fs').promises;
        await fs.writeFile(filePath, content, 'utf8');
      } else {
        const blob = new Blob([content], { type: 'text/markdown' });
        saveAs(blob, filePath);
      }
    } catch (error) {
      throw new Error(`Failed to export Markdown: ${error}`);
    }
  }

  private htmlToMarkdown(html: string): string {
    if (typeof document === 'undefined') {
      return html.replace(/<[^>]*>/g, '');
    }
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    let markdown = tempDiv.textContent || tempDiv.innerText || '';
    
    // Convert common HTML patterns to Markdown
    markdown = markdown.replace(/<strong>(.*?)<\/strong>/gi, '**$1**');
    markdown = markdown.replace(/<em>(.*?)<\/em>/gi, '*$1*');
    markdown = markdown.replace(/<h1>(.*?)<\/h1>/gi, '# $1');
    markdown = markdown.replace(/<h2>(.*?)<\/h2>/gi, '## $1');
    markdown = markdown.replace(/<h3>(.*?)<\/h3>/gi, '### $1');
    markdown = markdown.replace(/<ul>(.*?)<\/ul>/gis, '$1');
    markdown = markdown.replace(/<li>(.*?)<\/li>/gi, '- $1');
    markdown = markdown.replace(/<ol>(.*?)<\/ol>/gis, '$1');
    markdown = markdown.replace(/<li>(.*?)<\/li>/gi, '1. $1');
    
    return markdown;
  }
}
