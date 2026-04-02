import { useState, useEffect } from 'react';

const COLUMNS = ['Lead', 'Contactado', 'Negociação', 'Ganho', 'Perdido'];

const COL_COLORS = {
  'Lead': '#6366f1',
  'Contactado': '#f59e0b',
  'Negociação': '#06b6d4',
  'Ganho': '#22c55e',
  'Perdido': '#ef4444',
};

export default function Kanban() {
  const [contacts, setContacts] = useState([]);
  const [dragging, setDragging] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const load = () => {
    fetch('/api/contacts')
      .then((r) => r.json())
      .then((d) => { setContacts(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const onDragStart = (e, contact) => {
    setDragging(contact);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDrop = async (e, stage) => {
    e.preventDefault();
    if (!dragging || dragging.stage === stage) return;
    await fetch(`/api/contacts/${dragging.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage }),
    });
    setDragging(null);
    load();
    showToast(`${dragging.name || 'Contato'} movido para ${stage}`);
  };

  const onDragOver = (e) => e.preventDefault();

  return (
    <div className="page" style={{ overflow: 'auto' }}>
      <div className="page-header">
        <div>
          <h2>Funil de Vendas</h2>
          <p>{contacts.length} contato{contacts.length !== 1 ? 's' : ''} no funil</p>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: 60 }}>Carregando funil...</p>
      ) : (
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', minWidth: 'max-content', paddingBottom: 16 }}>
          {COLUMNS.map((col) => {
            const cards = contacts.filter((c) => c.stage === col);
            return (
              <div
                key={col}
                onDrop={(e) => onDrop(e, col)}
                onDragOver={onDragOver}
                style={{
                  width: 240,
                  background: 'var(--bg-2)',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  overflow: 'hidden',
                  minHeight: 300,
                  flexShrink: 0,
                }}
              >
                {/* Column header */}
                <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: COL_COLORS[col], flexShrink: 0 }} />
                  <span style={{ fontWeight: 700, fontSize: 13 }}>{col}</span>
                  <span style={{
                    marginLeft: 'auto',
                    background: 'var(--bg-3)',
                    border: '1px solid var(--border)',
                    borderRadius: 20,
                    padding: '1px 8px',
                    fontSize: 11,
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                  }}>{cards.length}</span>
                </div>

                {/* Cards */}
                <div style={{ padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {cards.map((c) => (
                    <div
                      key={c.id}
                      draggable
                      onDragStart={(e) => onDragStart(e, c)}
                      style={{
                        background: dragging?.id === c.id ? 'var(--bg-3)' : 'var(--bg-3)',
                        border: '1px solid var(--border)',
                        borderLeft: `3px solid ${COL_COLORS[col]}`,
                        borderRadius: 10,
                        padding: '12px 14px',
                        cursor: 'grab',
                        opacity: dragging?.id === c.id ? 0.5 : 1,
                        transition: 'opacity 0.15s, box-shadow 0.15s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.3)')}
                      onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'none')}
                    >
                      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{c.name || 'Sem nome'}</div>
                      {c.deal_value && (
                        <div style={{ fontSize: 13, color: 'var(--green)', fontWeight: 700, marginBottom: 4 }}>
                          R$ {c.deal_value}
                        </div>
                      )}
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{c.phone}</div>
                      {c.follow_up_date && (
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                          📅 {new Date(c.follow_up_date + 'T12:00').toLocaleDateString('pt-BR')}
                        </div>
                      )}
                    </div>
                  ))}
                  {cards.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)', fontSize: 12 }}>
                      Arraste cards aqui
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {toast && <div className="toast">✅ {toast}</div>}
    </div>
  );
}
