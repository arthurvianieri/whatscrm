import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();
const getSupabase = () =>
  createClient(process.env.SUPABASE_URL || 'http://placeholder', process.env.SUPABASE_KEY || 'placeholder');

router.get('/:contactId', async (req, res) => {
  const { data, error } = await getSupabase()
    .from('messages').select('*')
    .eq('contact_id', req.params.contactId)
    .order('created_at', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

export default router;
