import { useState, useEffect } from 'react';

const STAGES = ['Lead', 'Contactado', 'Negociação', 'Ganho', 'Perdido'];
const PRIORITIES = ['Normal', 'Alta', 'Baixa'];

function stageBadge(stage) {
  const map = {
    'Lead': 'badge-lead',
    'Contactado': 'badge-contactado',
    'Negociação': 'badge-negociacao',
    'Ganho': 'badge-ganho',
    'Perdido': 'badge-perdido',
  };
  return map[stage] || 'badge-lead';
}

function priorityBadge(p) {
  const map = { 'Alta': 'badge-alta', 'Baixa': 'badge-baixa', 'Normal': 'badge-normal' };
  return map[p] || 'badge-normal';
}

const emptyForm = { name: '', phone: '', company: '', deal_value: '', origin: '', stage: 'Lead', priority: 'Normal', follow_up_date: '' };

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    fetch('/api/contacts')
      .then((r) => r.json())
      .then((d) => { setContacts(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const openNew = () => { setForm(emptyForm); setEditing(null); setModal(true); };
  const openEdit = (c) => { setForm({ ...emptyForm, ...c }); setEditing(c.id); setModal(true); };
  const closeModal = () => setModal(false);

  const save = async () => {
    const url = editing ? `/api/contacts/${editing}` : '/api/contacts';
    const method = editing ? 'PATCH' : 'POST';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    if (res.ok) { load(); setModal(false); showToast(editing ? 'Contato atualizado!' : 'Contato criado!'); }
    else showToast('Erro ao salvar contato');
  };

  const del = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Remover este contato?')) return;
    await fetch(`/api/contacts/${id}`, { method: 'DELETE' });
    load();
    showToast('Contato removido');
  };

  const filtered = contacts.filter(
    (c) =>
      (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.phone || '').includes(search)
  );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Contatos</h2>
          <p>{contacts.length} contato{contacts.length !== 1 ? 's' : ''} cadastrado{contacts.length !== 1 ? 's' : ''}</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nome ou telefone..." />
          </div>
          <button className="btn btn-primary" onClick={openNew}>+ Novo Contato</button>
        </div>
      </div>

      <div className="stats-grid">
        {['Lead','Contactado','Negociação','Ganho'].map((s) => (
          <div className="stat-card" key={s}>
            <div className="stat-label">{s}</div>
            <div className="stat-value">{contacts.filter((c) => c.stage === s).length}</div>
          </div>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Telefone</th>
              <th>Empresa</th>
              <th>Etapa</th>
              <th>Prioridade</th>
              <th>Valor</th>
              <th>Follow-up</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Carregando...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={8}><div className="empty"><div className="empty-icon">👥</div><p>Nenhum contato encontrado</p></div></td></tr>
            ) : (
              filtered.map((c) => (
                <tr key={c.id} onClick={() => openEdit(c)}>
                  <td><strong>{c.name || '—'}</strong></td>
                  <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{c.phone}</td>
                  <td>{c.company || '—'}</td>
                  <td><span className={`badge ${stageBadge(c.stage)}`}>{c.stage}</span></td>
                  <td><span className={`badge ${priorityBadge(c.priority)}`}>{c.priority}</span></td>
                  <td>{c.deal_value ? `R$ ${c.deal_value}` : '—'}</td>
                  <td>{c.follow_up_date ? new Date(c.follow_up_date + 'T12:00').toLocaleDateString('pt-BR') : '—'}</td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <button className="btn-icon danger" onClick={(e) => del(c.id, e)} title="Remover">🗑️</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editing ? 'Editar Contato' : 'Novo Contato'}</h3>
            <div className="form-grid">
              <div className="field">
                <label>Nome</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nome completo" />
              </div>
              <div className="field">
                <label>Telefone</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="5531999999999" />
              </div>
              <div className="field">
                <label>Empresa</label>
                <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Nome da empresa" />
              </div>
              <div className="field">
                <label>Origem</label>
                <input value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} placeholder="Instagram, Google..." />
              </div>
              <div className="field">
                <label>Valor do Negócio</label>
                <input value={form.deal_value} onChange={(e) => setForm({ ...form, deal_value: e.target.value })} placeholder="0,00" />
              </div>
              <div className="field">
                <label>Follow-up</label>
                <input type="date" value={form.follow_up_date} onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })} />
              </div>
              <div className="field">
                <label>Etapa</label>
                <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>
                  {STAGES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Prioridade</label>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button className="btn btn-ghost" onClick={closeModal}>Cancelar</button>
              <button className="btn btn-primary" onClick={save}>{editing ? 'Salvar' : 'Criar Contato'}</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">✅ {toast}</div>}
    </div>
  );
}
