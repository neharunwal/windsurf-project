# Word Clone - Desktop Document Editor

A Microsoft Word-like desktop application built with Electron, React, and TypeScript, featuring real-time collaboration and document export capabilities.

## Features

### Core Functionality
- **Rich Text Editor**: Full-featured text editor with formatting options using Quill.js
- **Document Management**: Create, open, save, and save as documents
- **Export Options**: Export documents to PDF, DOCX, and Markdown formats
- **Cross-Platform**: Works on Windows, macOS, and Linux

### Collaboration Features
- **Real-time Collaboration**: Multiple users can edit documents simultaneously
- **User Presence**: See who's currently viewing and editing the document
- **Live Status Updates**: Real-time status indicators for online users

### User Interface
- **Modern UI**: Clean, professional interface similar to Microsoft Word
- **Toolbar**: Quick access to formatting tools and document actions
- **Status Bar**: Word count, character count, and modification status
- **Collaboration Panel**: Side panel for managing collaboration features

## Technology Stack

### Frontend
- **React 18**: Modern UI framework with hooks
- **TypeScript**: Type-safe development
- **Quill.js**: Rich text editing
- **Socket.IO Client**: Real-time collaboration
- **Vite**: Fast development and build tool

### Backend (Desktop)
- **Electron**: Cross-platform desktop application framework
- **Node.js**: Runtime environment

### Export Libraries
- **jsPDF**: PDF generation
- **File-Saver**: File download functionality

## Installation

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Setup
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

## Development

### Running in Development Mode
```bash
npm run dev
```
This will start both the React development server and the Electron main process.

### Building for Production
```bash
npm run build
```

### Packaging the Application
```bash
# Create distributable packages
npm run dist

# Create directory build (for testing)
npm run pack
```

## Project Structure

```
src/
├── main/                 # Electron main process
│   ├── main.ts          # Main application entry point
│   └── preload.ts       # Preload script for security
├── renderer/            # React frontend
│   ├── components/      # React components
│   │   ├── Toolbar.tsx
│   │   ├── Editor.tsx
│   │   ├── StatusBar.tsx
│   │   └── CollaborationPanel.tsx
│   ├── services/        # Business logic
│   │   ├── DocumentService.ts
│   │   └── ExportService.ts
│   ├── types/           # TypeScript type definitions
│   │   └── global.d.ts
│   ├── App.tsx         # Main application component
│   ├── main.tsx        # React entry point
│   ├── index.html      # HTML template
│   └── App.css         # Application styles
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
├── tsconfig.main.json   # Main process TypeScript config
└── vite.config.ts       # Vite build configuration
```

## Usage

### Document Operations
1. **New Document**: `Ctrl+N` or File → New Document
2. **Open Document**: `Ctrl+O` or File → Open
3. **Save Document**: `Ctrl+S` or File → Save
4. **Save As**: `Ctrl+Shift+S` or File → Save As

### Export Options
- **PDF**: File → Export as PDF
- **DOCX**: File → Export as DOCX
- **Markdown**: Available programmatically via ExportService

### Collaboration
1. Click the collaboration button (👥) in the toolbar
2. The collaboration panel will show online users
3. Real-time updates will sync automatically

## File Formats

### Native Format
Documents are saved as JSON with metadata including:
- Document title and content
- Last modified timestamp
- Collaborator information

### Export Formats
- **PDF**: Formatted document with layout preserved
- **DOCX**: Basic Word document format
- **TXT**: Plain text export
- **Markdown**: Structured text format

## Collaboration Architecture

The application uses Socket.IO for real-time collaboration:
- **Document Rooms**: Each document has a unique room ID
- **User Events**: Join/leave events broadcast to all users
- **Content Sync**: Real-time content updates between users
- **Status Indicators**: Online/offline user status

## Security

- **Context Isolation**: Electron security feature enabled
- **Node Integration**: Disabled in renderer process
- **Preload Script**: Secure bridge between main and renderer

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Future Enhancements

- [ ] Advanced formatting options (tables, images)
- [ ] Document templates
- [ ] Version history and tracking
- [ ] Cloud storage integration
- [ ] Spell checking and grammar
- [ ] Find and replace functionality
- [ ] Print functionality
- [ ] Password protection for documents
- [ ] Auto-save feature
- [ ] Document statistics and analytics

## Troubleshooting

### Common Issues
1. **Build Errors**: Ensure all dependencies are installed
2. **Electron Issues**: Check that Node.js version is compatible
3. **Font Issues**: Verify system fonts are available
4. **Export Problems**: Check file permissions and disk space

### Development Tips
- Use browser DevTools for debugging React components
- Check Electron DevTools for main process issues
- Monitor console for collaboration socket events
- Verify file paths in cross-platform environments
