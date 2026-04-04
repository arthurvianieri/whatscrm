import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

const getSupabase = () =>
  createClient(process.env.SUPABASE_URL || 'http://placeholder', process.env.SUPABASE_KEY || 'placeholder');

router.post('/', async (req, res) => {
  try {
    const { event, data } = req.body;

    if (event !== 'messages.upsert' && event !== 'MESSAGES_UPSERT') return res.sendStatus(200);
    
    // Evolution API V1 sends payload inside data directly, V2 sends inside data.message
    const msgData = data?.message?.key ? data.message : data;
    
    if (!msgData || msgData.key?.fromMe === true) return res.sendStatus(200);

    const remoteJid = msgData.key?.remoteJid || '';
    const phone = remoteJid.replace('@s.whatsapp.net', '');
    const text =
      msgData.message?.conversation ||
      msgData.message?.extendedTextMessage?.text ||
      '[media]';
    const name = msgData.pushName || data?.sender?.pushName || data?.pushName || phone;

    if (!phone || phone.includes('@') || phone === 'status') return res.sendStatus(200);

    const supabase = getSupabase();

    let { data: contact } = await supabase
      .from('contacts')
      .select('id')
      .eq('phone', phone)
      .single();

    if (!contact) {
      const { data: newContact, error } = await supabase
        .from('contacts')
        .insert({ name, phone, stage: 'Lead' })
        .select('id')
        .single();
      if (error) throw error;
      contact = newContact;
    }

    const { error: msgError } = await supabase.from('messages').insert({
      contact_id: contact.id,
      direction: 'in',
      text,
    });
    if (msgError) throw msgError;

    return res.sendStatus(200);
  } catch (err) {
    console.error('Webhook error:', err.message);
    return res.sendStatus(500);
  }
});

export default router;
