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
}

const Toolbar: React.FC<ToolbarProps> = ({
  document,
  onTitleChange,
  onToggleCollaboration,
  isCollaborationMode,
  onNewDocument,
  onOpenDocument,
  onSaveDocument,
}) => {
  const handleFontSizeChange = (size: string) => {
    // Apply font size to the current selection in Quill editor
    if (typeof window !== 'undefined') {
      const quillEditor = window.document.querySelector('.ql-editor') as any;
      if (quillEditor && quillEditor.__quill) {
        const quill = quillEditor.__quill;
        const range = quill.getSelection();
        if (range) {
          quill.formatText(range.index, range.length, 'size', size, 'user');
        }
      }
    }
  };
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
