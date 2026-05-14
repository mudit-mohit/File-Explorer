import { useState, useEffect } from 'react';
import './App.css';

const initialTree = { name: 'Workspace', type: 'folder', children: [] };

function App() {
  const [tree, setTree] = useState(initialTree);
  const [editingFile, setEditingFile] = useState(null);
  const [menu, setMenu] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('fileTree');
    if (saved) {
      setTree(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('fileTree', JSON.stringify(tree));
  }, [tree]);

  const findNode = (node, path) => {
    if (path.length === 0) return node;
    const [first, ...rest] = path;
    const child = node.children.find((c) => c.name === first);
    return child ? findNode(child, rest) : null;
  };

  const addItem = (path, type) => {
    const name = prompt(`Enter ${type} name:`);
    if (!name) return;
    const parent = findNode(tree, path);
    if (!parent || parent.type !== 'folder') return;

    const newItem = {
      name,
      type,
      children: type === 'folder' ? [] : undefined,
      content: type === 'file' ? '' : undefined,
    };

    parent.children.push(newItem);
    setTree({ ...tree });
  };

  const deleteItem = (path) => {
    if (path.length === 0) return;
    const parentPath = path.slice(0, -1);
    const parent = findNode(tree, parentPath);
    const name = path[path.length - 1];
    const index = parent.children.findIndex((c) => c.name === name);
    if (index >= 0) {
      parent.children.splice(index, 1);
      setTree({ ...tree });
    }
  };

  const renameItem = (path, newName) => {
    const node = findNode(tree, path);
    if (node) {
      node.name = newName;
      setTree({ ...tree });
    }
  };

  const editFile = (path) => {
    const node = findNode(tree, path);
    if (!node || node.type !== 'file') return;
    setEditingFile({ path, content: node.content });
  };

  const updateFile = (path, content) => {
    const node = findNode(tree, path);
    if (node) {
      node.content = content;
      setTree({ ...tree });
    }
  };

  const handleMenuAction = (action) => {
    if (!menu) return;
    const { path } = menu;

    if (action === 'addFile') addItem(path, 'file');
    else if (action === 'addFolder') addItem(path, 'folder');
    else if (action === 'delete') deleteItem(path);
    else if (action === 'rename') {
      const newName = prompt('Enter new name:');
      if (newName) renameItem(path, newName);
    }

    setMenu(null);
  };

  return (
    <div className="app-shell">
      <header className="hero-card">
        <div>
          <p className="eyebrow">Workspace playground</p>
          <h1>VS Code-style File Explorer</h1>
          <p className="hero-description">
            Build and explore nested files and folders directly in the browser.
            Create, rename, delete, and edit file content with a smooth workspace feel.
          </p>
        </div>

        <div className="hero-actions">
          <button className="button button-primary" onClick={() => addItem([], 'file')}>
            + Create File
          </button>
          <button className="button" onClick={() => addItem([], 'folder')}>
            📁 Create Folder
          </button>
        </div>
      </header>

      <main className="workspace-layout">
        <section className="panel panel-tree">
          <div className="panel-header">
            <div>
              <h2>Workspace</h2>
              <p>Right-click on folders to add, rename, or delete items.</p>
            </div>
            <div className="status-pill">Live editing</div>
          </div>

          <div className="tree-container">
            {tree.children.length === 0 ? (
              <div className="empty-state">
                <strong>Nothing here yet.</strong> Create a file or folder to get started.
              </div>
            ) : null}

            <TreeNode
              node={tree}
              path={[]}
              onContextMenu={(path, e) => setMenu({ path, x: e.clientX, y: e.clientY })}
              onEdit={editFile}
              root
            />
          </div>
        </section>
      </main>

      {editingFile && (
        <div className="overlay" onClick={() => setEditingFile(null)}>
          <div className="editor" onClick={(e) => e.stopPropagation()}>
            <div className="editor-header">
              <div>
                <p className="eyebrow">Editing file</p>
                <h3>{editingFile.path.join('/')}</h3>
              </div>
              <button className="ghost-button" onClick={() => setEditingFile(null)}>
                Close
              </button>
            </div>
            <textarea
              value={editingFile.content}
              onChange={(e) => updateFile(editingFile.path, e.target.value)}
            />
          </div>
        </div>
      )}

      {menu && (
        <div className="context-menu" style={{ left: menu.x, top: menu.y }}>
          <button onClick={() => handleMenuAction('addFile')}>Add File</button>
          <button onClick={() => handleMenuAction('addFolder')}>Add Folder</button>
          <button onClick={() => handleMenuAction('rename')}>Rename</button>
          <button onClick={() => handleMenuAction('delete')}>Delete</button>
        </div>
      )}
    </div>
  );
}

function TreeNode({ node, path, onContextMenu, onEdit, root = false }) {
  const [expanded, setExpanded] = useState(true);
  const isFolder = node.type === 'folder';
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className={`tree-node ${root ? 'root-node' : ''}`}>
      <div
        className="node-header"
        onContextMenu={(e) => {
          e.preventDefault();
          onContextMenu(path, e);
        }}
      >
        {isFolder && (
          <button className="toggle" onClick={() => setExpanded(!expanded)}>
            {expanded ? '▼' : '▶'}
          </button>
        )}
        <div
          className={`node-label ${node.type}`}
          onClick={() => {
            if (node.type === 'file') onEdit(path);
            else setExpanded(!expanded);
          }}
        >
          <span className="node-icon">{node.type === 'folder' ? '📁' : '📄'}</span>
          {root ? 'Workspace' : node.name}
        </div>
      </div>

      {isFolder && expanded && hasChildren && (
        <div className="children">
          {node.children.map((child) => (
            <TreeNode
              key={child.name}
              node={child}
              path={[...path, child.name]}
              onContextMenu={onContextMenu}
              onEdit={onEdit}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
