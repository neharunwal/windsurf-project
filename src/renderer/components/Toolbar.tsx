import React from 'react';
import { Document } from '../services/DocumentService';

interface ToolbarProps {
  document: Document;
  onTitleChange: (title: string) => void;
  onToggleCollaboration: () => void;
  isCollaborationMode: boolean;
  onNewDocument: () => void;
  onOpenDocument: () => void;
  onSaveDocument: () => void;
  onFontFamilyChange: (font: string) => void;
  onFontSizeChange: (size: string) => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
  document,
  onTitleChange,
  onToggleCollaboration,
  isCollaborationMode,
  onNewDocument,
  onOpenDocument,
  onSaveDocument,
  onFontFamilyChange,
  onFontSizeChange,
}) => {
  return (
    <div className="toolbar">
      <div className="toolbar-section">
        <input
          type="text"
          className="document-title"
          value={document.title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Untitled Document"
        />
      </div>
      
      <div className="toolbar-divider" />
      
      <div className="toolbar-section">
        <button className="btn btn-icon" title="New Document" onClick={onNewDocument}>
          📄
        </button>
        <button className="btn btn-icon" title="Open" onClick={onOpenDocument}>
          📁
        </button>
        <button className="btn btn-icon" title="Save" onClick={onSaveDocument}>
          💾
        </button>
      </div>
      
      <div className="toolbar-divider" />
      
      <div className="toolbar-section">
        <button className="btn btn-icon" title="Undo">
          ↶
        </button>
        <button className="btn btn-icon" title="Redo">
          ↷
        </button>
      </div>
      
      <div className="toolbar-divider" />
      
      <div className="toolbar-section">
        <select 
          className="font-selector" 
          onChange={(e) => onFontFamilyChange(e.target.value)}
          title="Font Family"
        >
          <option value="Arial">Arial</option>
          <option value="Times New Roman">Times New Roman</option>
          <option value="Helvetica">Helvetica</option>
          <option value="Georgia">Georgia</option>
          <option value="Verdana">Verdana</option>
          <option value="Courier New">Courier New</option>
        </select>
        
        <select 
          className="font-size-selector" 
          onChange={(e) => onFontSizeChange(e.target.value)}
          title="Font Size"
        >
          <option value="10px">10</option>
          <option value="12px" selected>12</option>
          <option value="14px">14</option>
          <option value="16px">16</option>
          <option value="18px">18</option>
          <option value="20px">20</option>
          <option value="24px">24</option>
          <option value="28px">28</option>
          <option value="32px">32</option>
          <option value="36px">36</option>
        </select>
      </div>
      
      <div className="toolbar-divider" />
      
      <div className="toolbar-section">
        <button className="btn btn-icon" title="Bold">
          <strong>B</strong>
        </button>
        <button className="btn btn-icon" title="Italic">
          <em>I</em>
        </button>
        <button className="btn btn-icon" title="Underline">
          <u>U</u>
        </button>
      </div>
      
      <div className="toolbar-divider" />
      
      <div className="toolbar-section">
        <button className="btn btn-icon" title="Bulleted List">
          •
        </button>
        <button className="btn btn-icon" title="Numbered List">
          1.
        </button>
      </div>
      
      <div className="toolbar-divider" />
      
      <div className="toolbar-section">
        <button
          className={`btn btn-icon ${isCollaborationMode ? 'active' : ''}`}
          title="Toggle Collaboration"
          onClick={onToggleCollaboration}
        >
          👥
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
