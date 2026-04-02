import { useState, useEffect } from 'react';

const FIELD_TYPES = [
  { value: 'texto', label: '📝 Texto' },
  { value: 'numero', label: '🔢 Número' },
  { value: 'moeda', label: '💰 Moeda' },
  { value: 'data', label: '📅 Data' },
  { value: 'selecao', label: '📋 Seleção' },
  { value: 'booleano', label: '✅ Booleano' },
];

const TYPE_ICON = {
  texto: '📝', numero: '🔢', moeda: '💰', data: '📅', selecao: '📋', booleano: '✅',
};

export default function Fields() {
  const [fields, setFields] = useState([]);
  const [modal, setModal] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState('texto');
  const [toast, setToast] = useState('');

  const load = () => {
    fetch('/api/fields').then((r) => r.json()).then((d) => setFields(Array.isArray(d) ? d : []));
  };

  useEffect(() => { load(); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const save = async () => {
    if (!name.trim()) return;
    const res = await fetch('/api/fields', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), type }),
    });
    if (res.ok) { load(); setModal(false); setName(''); setType('texto'); showToast('Campo criado!'); }
    else showToast('Erro ao criar campo');
  };

  const del = async (id) => {
    if (!confirm('Remover este campo?')) return;
    await fetch(`/api/fields/${id}`, { method: 'DELETE' });
    load();
    showToast('Campo removido');
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Campos Personalizados</h2>
          <p>Adicione campos extras ao perfil dos seus contatos</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>+ Novo Campo</button>
      </div>

      {fields.length === 0 ? (
        <div className="empty" style={{ marginTop: 60 }}>
          <div className="empty-icon">🗂️</div>
          <p>Nenhum campo personalizado criado</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {fields.map((f) => (
            <div key={f.id} style={{
              background: 'var(--bg-2)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              padding: '18px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 10,
                background: 'rgba(37,211,102,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, flexShrink: 0,
              }}>
                {TYPE_ICON[f.type] || '📝'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{f.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2, textTransform: 'capitalize' }}>{f.type}</div>
              </div>
              <button className="btn-icon danger" onClick={() => del(f.id)} title="Remover campo">🗑️</button>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 380 }}>
            <h3>Novo Campo Personalizado</h3>
            <div className="field" style={{ marginBottom: 14 }}>
              <label>Nome do campo</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: CPF, Segmento, Plano..." autoFocus />
            </div>
            <div className="field">
              <label>Tipo</label>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                {FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div className="form-actions">
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={save}>Criar Campo</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">✅ {toast}</div>}
    </div>
  );
}
