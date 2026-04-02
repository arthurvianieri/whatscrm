import { useState } from 'react';

const PROVIDERS = [
  { id: 'evolution', label: 'Evolution API', icon: '⚡' },
  { id: 'zapi', label: 'Z-API', icon: '🔌' },
  { id: 'meta', label: 'Meta Oficial', icon: '🔵' },
];

const PAYLOADS = {
  evolution: `{
  "event": "messages.upsert",
  "data": {
    "key": {
      "remoteJid": "5531998123456@s.whatsapp.net",
      "fromMe": false
    },
    "message": {
      "conversation": "Olá, gostaria de saber mais!"
    },
    "pushName": "Nome do Contato"
  }
}`,
  zapi: `{
  "phone": "5531998123456",
  "body": "Olá, gostaria de saber mais!",
  "fromMe": false,
  "momment": 1700000000000,
  "senderName": "Nome do Contato"
}`,
  meta: `{
  "object": "whatsapp_business_account",
  "entry": [{
    "changes": [{
      "value": {
        "messages": [{
          "from": "5531998123456",
          "text": { "body": "Olá!" },
          "type": "text",
          "timestamp": "1700000000"
        }]
      }
    }]
  }]
}`,
};

const NODE_EXAMPLES = {
  evolution: `// Evolution API — webhook handler
app.post('/webhook', (req, res) => {
  const { event, data } = req.body;
  if (event !== 'messages.upsert') return res.sendStatus(200);
  if (data.key.fromMe) return res.sendStatus(200);

  const phone = data.key.remoteJid.replace('@s.whatsapp.net', '');
  const text = data.message?.conversation || '[media]';
  const name = data.pushName || phone;

  // ... salvar no banco
  res.sendStatus(200);
});`,
  zapi: `// Z-API — webhook handler
app.post('/webhook', (req, res) => {
  const { phone, body, fromMe, senderName } = req.body;
  if (fromMe) return res.sendStatus(200);

  const text = body || '[media]';
  const name = senderName || phone;

  // ... salvar no banco
  res.sendStatus(200);
});`,
  meta: `// Meta Oficial — webhook handler
app.post('/webhook', (req, res) => {
  const entry = req.body.entry?.[0];
  const msg = entry?.changes?.[0]?.value?.messages?.[0];
  if (!msg) return res.sendStatus(200);

  const phone = msg.from;
  const text = msg.text?.body || '[media]';

  // ... salvar no banco
  res.sendStatus(200);
});`,
};

export default function Webhook() {
  const [provider, setProvider] = useState('evolution');
  const [copied, setCopied] = useState('');
  const webhookUrl = `${window.location.origin}/webhook`;

  const copy = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 2500);
  };

  const configCmd = `curl -X POST ${process.env.EVOLUTION_URL || 'https://sua-evolution.up.railway.app'}/webhook/set/SUA_INSTANCIA \\
  -H "apikey: SUA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"url": "${webhookUrl}", "events": ["MESSAGES_UPSERT"]}'`;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Webhook / API</h2>
          <p>Configure a integração com seu provedor WhatsApp</p>
        </div>
      </div>

      {/* Webhook URL */}
      <div style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 14, padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>🔗 URL do Webhook</h3>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{
            flex: 1, padding: '12px 16px',
            background: 'var(--bg-3)', border: '1px solid var(--border)',
            borderRadius: 8, fontFamily: 'monospace', fontSize: 14,
            color: 'var(--green)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {webhookUrl}
          </div>
          <button className="btn btn-primary" onClick={() => copy(webhookUrl, 'url')}>
            {copied === 'url' ? '✅ Copiado!' : '📋 Copiar'}
          </button>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 12 }}>
          Configure esta URL como webhook no painel do seu provedor para receber mensagens em tempo real.
        </p>
      </div>

      {/* Provider selector */}
      <div style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 14, padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>⚙️ Provedor de WhatsApp</h3>
        <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          {PROVIDERS.map((p) => (
            <button
              key={p.id}
              onClick={() => setProvider(p.id)}
              style={{
                padding: '10px 20px',
                borderRadius: 8,
                border: `1px solid ${provider === p.id ? 'var(--green)' : 'var(--border)'}`,
                background: provider === p.id ? 'rgba(37,211,102,0.1)' : 'var(--bg-3)',
                color: provider === p.id ? 'var(--green)' : 'var(--text-muted)',
                fontWeight: 600, fontSize: 14, cursor: 'pointer',
                transition: 'all 0.15s',
                display: 'flex', alignItems: 'center', gap: 8,
              }}
            >
              {p.icon} {p.label}
            </button>
          ))}
        </div>

        {/* Payload example */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Payload de Exemplo
            </span>
            <button className="btn btn-ghost" style={{ fontSize: 12, padding: '5px 12px' }} onClick={() => copy(PAYLOADS[provider], 'payload')}>
              {copied === 'payload' ? '✅ Copiado' : '📋 Copiar'}
            </button>
          </div>
          <pre style={{
            background: 'var(--bg-3)', border: '1px solid var(--border)',
            borderRadius: 10, padding: '16px 18px',
            fontSize: 12, fontFamily: 'monospace', color: 'var(--text)',
            overflow: 'auto', lineHeight: 1.6,
          }}>
            {PAYLOADS[provider]}
          </pre>
        </div>

        {/* Node.js example */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Código Node.js
            </span>
            <button className="btn btn-ghost" style={{ fontSize: 12, padding: '5px 12px' }} onClick={() => copy(NODE_EXAMPLES[provider], 'code')}>
              {copied === 'code' ? '✅ Copiado' : '📋 Copiar'}
            </button>
          </div>
          <pre style={{
            background: 'var(--bg-3)', border: '1px solid var(--border)',
            borderRadius: 10, padding: '16px 18px',
            fontSize: 12, fontFamily: 'monospace', color: '#a5b4fc',
            overflow: 'auto', lineHeight: 1.6,
          }}>
            {NODE_EXAMPLES[provider]}
          </pre>
        </div>
      </div>

      {/* Evolution config command */}
      {provider === 'evolution' && (
        <div style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 14, padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>🚀 Configurar via cURL</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
            Execute este comando para registrar o webhook automaticamente na Evolution API:
          </p>
          <div style={{ position: 'relative' }}>
            <pre style={{
              background: 'var(--bg-3)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '16px 18px',
              fontSize: 12, fontFamily: 'monospace', color: 'var(--text)',
              overflow: 'auto', lineHeight: 1.6,
            }}>
              {configCmd}
            </pre>
            <button
              className="btn btn-ghost"
              style={{ position: 'absolute', top: 10, right: 10, fontSize: 12, padding: '5px 12px' }}
              onClick={() => copy(configCmd, 'cmd')}
            >
              {copied === 'cmd' ? '✅' : '📋 Copiar'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
