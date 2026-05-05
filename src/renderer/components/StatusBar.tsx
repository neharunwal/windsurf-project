import React from 'react';
import { Document } from '../services/DocumentService';

interface StatusBarProps {
  document: Document;
  isModified: boolean;
  currentFilePath: string | null;
}

const StatusBar: React.FC<StatusBarProps> = ({
  document,
  isModified,
  currentFilePath,
}) => {
  const wordCount = document.content.trim() ? document.content.trim().split(/\s+/).length : 0;
  const characterCount = document.content.length;
  
  return (
    <div className="status-bar">
      <div className="status-left">
        <span>{currentFilePath || 'Untitled'}</span>
        {isModified && <span style={{ color: '#007acc' }}>• Modified</span>}
      </div>
      
      <div className="status-right">
        <span>{wordCount} words</span>
        <span>{characterCount} characters</span>
        <span>{document.lastModified.toLocaleTimeString()}</span>
      </div>
    </div>
  );
};

export default StatusBar;
