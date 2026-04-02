import { useState, useEffect, useRef } from 'react';

function formatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('pt-BR');
}

export default function Chat() {
  const [contacts, setContacts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEnd = useRef(null);

  const loadContacts = () => {
    fetch('/api/contacts')
      .then((r) => r.json())
      .then((d) => setContacts(Array.isArray(d) ? d : []));
  };

  const loadMessages = (id) => {
    if (!id) return;
    fetch(`/api/messages/${id}`)
      .then((r) => r.json())
      .then((d) => setMessages(Array.isArray(d) ? d : []));
  };

  useEffect(() => { loadContacts(); }, []);

  useEffect(() => {
    if (!selected) return;
    loadMessages(selected.id);
    const interval = setInterval(() => loadMessages(selected.id), 5000);
    return () => clearInterval(interval);
  }, [selected]);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!text.trim() || !selected || sending) return;
    setSending(true);
    await fetch('/api/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: selected.phone, message: text.trim(), contactId: selected.id }),
    });
    setText('');
    setTimeout(() => { loadMessages(selected.id); setSending(false); }, 500);
  };

  const filtered = contacts.filter(
    (c) => (c.name || '').toLowerCase().includes(search.toLowerCase()) || (c.phone || '').includes(search)
  );

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Contact list */}
      <div style={{
        width: 300,
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg-2)',
        flexShrink: 0,
      }}>
        <div style={{ padding: '16px 14px 12px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 10 }}>Conversas</h3>
          <div className="search-wrap" style={{ width: '100%' }}>
            <span className="search-icon">🔍</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar contato..."
              style={{ width: '100%' }}
            />
          </div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <div className="empty"><div className="empty-icon">💬</div><p>Nenhuma conversa</p></div>
          ) : (
            filtered.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelected(c)}
                style={{
                  padding: '14px 16px',
                  borderBottom: '1px solid var(--border)',
                  cursor: 'pointer',
                  background: selected?.id === c.id ? 'rgba(37,211,102,0.08)' : 'transparent',
                  transition: 'background 0.15s',
                  borderLeft: selected?.id === c.id ? '3px solid var(--green)' : '3px solid transparent',
                }}
                onMouseEnter={(e) => { if (selected?.id !== c.id) e.currentTarget.style.background = 'var(--bg-3)'; }}
                onMouseLeave={(e) => { if (selected?.id !== c.id) e.currentTarget.style.background = 'transparent'; }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: '50%',
                    background: 'var(--green)', color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: 15, flexShrink: 0,
                  }}>
                    {(c.name || 'C')[0].toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.name || c.phone}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{c.phone}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat area */}
      {!selected ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 48, opacity: 0.3 }}>💬</div>
          <p style={{ fontSize: 16 }}>Selecione um contato para conversar</p>
        </div>
      ) : (
        <>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Chat header */}
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg-2)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                background: 'var(--green)', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: 16,
              }}>
                {(selected.name || 'C')[0].toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{selected.name || selected.phone}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selected.phone} · {selected.stage}</div>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 8, background: 'var(--bg)' }}>
              {messages.length === 0 ? (
                <div className="empty"><div className="empty-icon" style={{ fontSize: 36 }}>📭</div><p>Sem mensagens ainda</p></div>
              ) : (
                (() => {
                  let lastDate = null;
                  return messages.map((m) => {
                    const msgDate = formatDate(m.created_at);
                    const showDate = msgDate !== lastDate;
                    lastDate = msgDate;
                    const isOut = m.direction === 'out';
                    return (
                      <div key={m.id}>
                        {showDate && (
                          <div style={{ textAlign: 'center', margin: '8px 0', color: 'var(--text-muted)', fontSize: 11 }}>
                            {msgDate}
                          </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: isOut ? 'flex-end' : 'flex-start' }}>
                          <div style={{
                            maxWidth: '65%',
                            padding: '10px 14px',
                            borderRadius: isOut ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                            background: isOut ? 'var(--green)' : 'var(--bg-2)',
                            color: isOut ? '#fff' : 'var(--text)',
                            fontSize: 14,
                            lineHeight: 1.5,
                            border: isOut ? 'none' : '1px solid var(--border)',
                          }}>
                            <div>{m.text}</div>
                            <div style={{ fontSize: 10, opacity: 0.65, textAlign: 'right', marginTop: 4 }}>
                              {formatTime(m.created_at)} {isOut ? '✓✓' : ''}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()
              )}
              <div ref={messagesEnd} />
            </div>

            {/* Input */}
            <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', background: 'var(--bg-2)', display: 'flex', gap: 10 }}>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
                placeholder="Digite sua mensagem..."
                style={{ flex: 1, borderRadius: 10 }}
              />
              <button
                className="btn btn-primary"
                onClick={send}
                disabled={sending || !text.trim()}
                style={{ opacity: (sending || !text.trim()) ? 0.6 : 1 }}
              >
                {sending ? '...' : '➤ Enviar'}
              </button>
            </div>
          </div>

          {/* Contact detail panel */}
          <div style={{ width: 240, borderLeft: '1px solid var(--border)', background: 'var(--bg-2)', padding: 20, overflowY: 'auto', flexShrink: 0 }}>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{
                width: 60, height: 60, borderRadius: '50%',
                background: 'var(--green)', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: 24, margin: '0 auto 10px',
              }}>
                {(selected.name || 'C')[0].toUpperCase()}
              </div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{selected.name || '—'}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{selected.phone}</div>
            </div>
            {[
              { label: 'Empresa', value: selected.company },
              { label: 'Etapa', value: selected.stage },
              { label: 'Prioridade', value: selected.priority },
              { label: 'Origem', value: selected.origin },
              { label: 'Valor', value: selected.deal_value ? `R$ ${selected.deal_value}` : null },
            ].map(({ label, value }) => value && (
              <div key={label} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: 14 }}>{value}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
