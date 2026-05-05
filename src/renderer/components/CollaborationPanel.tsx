import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

interface Collaborator {
  id: string;
  name: string;
  status: 'online' | 'offline';
  cursor?: {
    position: number;
    selection?: { start: number; end: number };
  };
}

interface CollaborationPanelProps {
  documentId: string;
  collaborators: Collaborator[];
}

const CollaborationPanel: React.FC<CollaborationPanelProps> = ({
  documentId,
  collaborators,
}) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<Collaborator[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const newSocket = io('http://localhost:3001');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      newSocket.emit('join-document', { documentId });
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    newSocket.on('user-joined', (user: Collaborator) => {
      setOnlineUsers(prev => [...prev, user]);
    });

    newSocket.on('user-left', (userId: string) => {
      setOnlineUsers(prev => prev.filter(user => user.id !== userId));
    });

    newSocket.on('document-updated', (content: string) => {
      // Handle real-time updates
    });

    return () => {
      newSocket.disconnect();
    };
  }, [documentId]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="collaboration-panel">
      <div className="collaboration-header">
        <h3>Collaboration</h3>
        <div style={{ 
          width: '8px', 
          height: '8px', 
          borderRadius: '50%', 
          backgroundColor: isConnected ? '#28a745' : '#dc3545' 
        }} />
      </div>
      
      <div className="collaboration-content">
        <div style={{ marginBottom: '16px' }}>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#666' }}>
            Online Users ({onlineUsers.length})
          </h4>
          
          {onlineUsers.map(user => (
            <div key={user.id} className="collaborator-item">
              <div className="collaborator-avatar">
                {getInitials(user.name)}
              </div>
              <div className="collaborator-info">
                <div className="collaborator-name">{user.name}</div>
                <div className="collaborator-status online">
                  {user.status}
                </div>
              </div>
            </div>
          ))}
          
          {onlineUsers.length === 0 && (
            <div style={{ 
              textAlign: 'center', 
              color: '#666', 
              fontSize: '12px',
              padding: '16px 0'
            }}>
              No one else is viewing this document
            </div>
          )}
        </div>
        
        <div>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#666' }}>
            Document Info
          </h4>
          <div style={{ fontSize: '11px', color: '#666' }}>
            <div>ID: {documentId}</div>
            <div>Status: {isConnected ? 'Connected' : 'Disconnected'}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CollaborationPanel;
