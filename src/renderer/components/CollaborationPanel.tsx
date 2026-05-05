import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

interface Collaborator {
  id: string;
  name: string;
  status: 'online' | 'offline';
  location?: string;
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
  const [shareLink, setShareLink] = useState<string>('');
  const [currentUserLocation, setCurrentUserLocation] = useState<string>('');
  const [joinCode, setJoinCode] = useState<string>('');

  useEffect(() => {
    const newSocket = io('http://localhost:3001');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      newSocket.emit('join-document', { documentId });
      
      // Get user location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const location = `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`;
            setCurrentUserLocation(location);
            newSocket.emit('user-location', { documentId, location });
          },
          (error) => {
            console.log('Location access denied:', error);
            setCurrentUserLocation('Location unavailable');
          }
        );
      }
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

    newSocket.on('user-location-updated', (data: { userId: string, location: string }) => {
      setOnlineUsers(prev => prev.map(user => 
        user.id === data.userId ? { ...user, location: data.location } : user
      ));
    });

    newSocket.on('document-updated', (content: string) => {
      // Handle real-time updates
    });

    return () => {
      newSocket.close();
    };
  }, [documentId]);

  useEffect(() => {
    // Generate document-specific sharing code
    // More practical for desktop app collaboration
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const shareCode = `DOC-${documentId.slice(0, 8).toUpperCase()}-${timestamp}`;
    setShareLink(shareCode);
  }, [documentId]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleJoinDocument = () => {
    if (joinCode.trim()) {
      // Parse the join code to extract document ID
      // Format: DOC-AB1234CD-2024-05-04T21-55-00
      const parts = joinCode.split('-');
      if (parts.length >= 2) {
        const extractedDocumentId = parts[1];
        // In a real app, this would load the shared document
        alert(`Joining document with ID: ${extractedDocumentId}\n\nFeature will be implemented to load the shared document.`);
      } else {
        alert('Invalid sharing code format');
      }
    }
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
            Share Document Code
          </h4>
          <div style={{ marginBottom: '12px' }}>
            <input
              type="text"
              value={shareLink}
              readOnly
              style={{
                width: '100%',
                padding: '6px',
                fontSize: '11px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                backgroundColor: '#f8f9fa',
                fontFamily: 'monospace'
              }}
            />
            <button
              onClick={() => {
                navigator.clipboard.writeText(shareLink);
                alert('Share code copied to clipboard!\n\nCollaborators can use this code to join your document.');
              }}
              style={{
                marginTop: '4px',
                padding: '4px 8px',
                fontSize: '10px',
                border: '1px solid #007acc',
                backgroundColor: '#007acc',
                color: 'white',
                borderRadius: '3px',
                cursor: 'pointer'
              }}
            >
              Copy Code
            </button>
            <div style={{ fontSize: '10px', color: '#999', marginTop: '4px' }}>
              Share this code with collaborators to join this document
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#666' }}>
            Join Document
          </h4>
          <div style={{ marginBottom: '12px' }}>
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              placeholder="Enter sharing code (e.g., DOC-AB1234CD-...)"
              style={{
                width: '100%',
                padding: '6px',
                fontSize: '11px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                backgroundColor: 'white',
                fontFamily: 'monospace'
              }}
            />
            <button
              onClick={handleJoinDocument}
              style={{
                marginTop: '4px',
                padding: '4px 8px',
                fontSize: '10px',
                border: '1px solid #28a745',
                backgroundColor: '#28a745',
                color: 'white',
                borderRadius: '3px',
                cursor: 'pointer'
              }}
            >
              Join Document
            </button>
            <div style={{ fontSize: '10px', color: '#999', marginTop: '4px' }}>
              Enter a sharing code to collaborate on a document
            </div>
          </div>
        </div>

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
                {user.location && (
                  <div className="collaborator-location" style={{ fontSize: '10px', color: '#999' }}>
                    📍 {user.location}
                  </div>
                )}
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
