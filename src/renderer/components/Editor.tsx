import React, { useEffect, useRef } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';


interface EditorProps {
  content: string;
  onChange: (content: string) => void;
}

const Editor: React.FC<EditorProps> = ({ content, onChange }) => {
  const quillRef = useRef<ReactQuill>(null);

  useEffect(() => {
    if (quillRef.current) {
      const quill = quillRef.current.getEditor();
      quill.focus();
      
      // Add image editing controls
      const toolbar = quill.getModule('toolbar');
      if (toolbar) {
        // Add image editing buttons
        const imageControls = document.createElement('span');
        imageControls.style.marginLeft = '10px';
        imageControls.style.display = 'flex';
        imageControls.style.alignItems = 'center';
        
        const resizeBtn = document.createElement('button');
        resizeBtn.innerHTML = '📐';
        resizeBtn.title = 'Resize Image';
        resizeBtn.style.fontSize = '12px';
        resizeBtn.style.padding = '3px 8px';
        resizeBtn.style.marginRight = '5px';
        
        const removeBtn = document.createElement('button');
        removeBtn.innerHTML = '🗑️';
        removeBtn.title = 'Remove Image';
        removeBtn.style.fontSize = '12px';
        removeBtn.style.padding = '3px 8px';
        
        resizeBtn.addEventListener('click', () => {
          let selectedImage = document.querySelector('.ql-editor img:focus') as HTMLImageElement;
          if (!selectedImage) {
            // Try to find image at cursor position
            const range = quill.getSelection();
            if (range) {
              const leaf = quill.getLeaf(range.index);
              if (leaf && leaf.domNode && leaf.domNode.tagName === 'IMG') {
                selectedImage = leaf.domNode as HTMLImageElement;
              }
            }
          }
          
          if (selectedImage) {
            const currentWidth = selectedImage.getAttribute('width') || '300';
            const newWidth = prompt('Enter new width (px):', currentWidth);
            if (newWidth && !isNaN(Number(newWidth))) {
              selectedImage.setAttribute('width', newWidth);
              if (selectedImage.style) {
                selectedImage.style.width = newWidth + 'px';
              }
            }
          } else {
            alert('Please click on an image to select it first');
          }
        });
        
        removeBtn.addEventListener('click', () => {
          let selectedImage = document.querySelector('.ql-editor img:focus') as HTMLImageElement;
          if (!selectedImage) {
            // Try to find image at cursor position
            const range = quill.getSelection();
            if (range) {
              const leaf = quill.getLeaf(range.index);
              if (leaf && leaf.domNode && leaf.domNode.tagName === 'IMG') {
                selectedImage = leaf.domNode as HTMLImageElement;
              }
            }
          }
          
          if (selectedImage) {
            selectedImage.remove();
          } else {
            alert('Please click on an image to select it first');
          }
        });
        
        imageControls.appendChild(resizeBtn);
        imageControls.appendChild(removeBtn);
        
        // Add to toolbar after image button
        const toolbarContainer = toolbar.container;
        if (toolbarContainer) {
          const imageButton = toolbarContainer.querySelector('.ql-image');
          if (imageButton) {
            imageButton.parentNode?.insertBefore(imageControls, imageButton.nextSibling);
          }
        }
      }
    }
  }, []);

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      [{ 'font': [] }],
      [{ 'size': ['small', false, 'large', 'huge'] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['clean']
    ],
  };

  const formats = [
    'header', 'font', 'size', 'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'list', 'bullet', 'indent',
    'align', 'link', 'image'
  ];

  
  return (
    <div className="editor">
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={content}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder="Start typing your document..."
        style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
      />
    </div>
  );
};

export default Editor;
