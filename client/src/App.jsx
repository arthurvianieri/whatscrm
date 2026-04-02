import { useState } from 'react';
import Contacts from './pages/Contacts.jsx';
import Kanban from './pages/Kanban.jsx';
import Chat from './pages/Chat.jsx';
import Fields from './pages/Fields.jsx';
import Webhook from './pages/Webhook.jsx';

const PAGES = [
  { id: 'contacts', label: 'Contatos', icon: '👥' },
  { id: 'kanban', label: 'Funil de Vendas', icon: '🎯' },
  { id: 'chat', label: 'Conversas', icon: '💬' },
  { id: 'fields', label: 'Campos Extras', icon: '🗂️' },
  { id: 'webhook', label: 'Webhook / API', icon: '🔗' },
];

function App() {
  const [page, setPage] = useState('contacts');

  const renderPage = () => {
    switch (page) {
      case 'contacts': return <Contacts onOpenChat={(c) => setPage('chat')} />;
      case 'kanban': return <Kanban />;
      case 'chat': return <Chat />;
      case 'fields': return <Fields />;
      case 'webhook': return <Webhook />;
      default: return null;
    }
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">💬</div>
          <div>
            <h1>WhatsCRM</h1>
            <span>Powered by WhatsApp</span>
          </div>
        </div>
        <nav>
          {PAGES.map((p) => (
            <button
              key={p.id}
              className={page === p.id ? 'active' : ''}
              onClick={() => setPage(p.id)}
            >
              <span className="nav-icon">{p.icon}</span>
              {p.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="status-dot">
            <div className="dot" />
            Sistema Online
          </div>
        </div>
      </aside>
      <main className="main">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
