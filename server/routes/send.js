import express from 'express';
import axios from 'axios';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();
const getSupabase = () =>
  createClient(process.env.SUPABASE_URL || 'http://placeholder', process.env.SUPABASE_KEY || 'placeholder');

router.post('/', async (req, res) => {
  const { phone, message, contactId } = req.body;
  if (!phone || !message) return res.status(400).json({ error: 'phone and message are required' });

  try {
    const evolutionUrl = `${process.env.EVOLUTION_URL}/message/sendText/${process.env.EVOLUTION_INSTANCE}`;
    await axios.post(
      evolutionUrl,
      { number: `${phone}@s.whatsapp.net`, textMessage: { text: message } },
      { headers: { apikey: process.env.EVOLUTION_KEY, 'Content-Type': 'application/json' } }
    );

    if (contactId) {
      await getSupabase().from('messages').insert({ contact_id: contactId, direction: 'out', text: message });
    }

    res.json({ success: true });
  } catch (err) {
    console.error('Send error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

export default router;
