import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();
const getSupabase = () =>
  createClient(process.env.SUPABASE_URL || 'http://placeholder', process.env.SUPABASE_KEY || 'placeholder');

router.get('/', async (req, res) => {
  const { data, error } = await getSupabase()
    .from('custom_fields').select('*').order('created_at', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.post('/', async (req, res) => {
  const { name, type } = req.body;
  if (!name || !type) return res.status(400).json({ error: 'name and type are required' });
  const { data, error } = await getSupabase()
    .from('custom_fields').insert({ name, type }).select().single();
  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
});

router.delete('/:id', async (req, res) => {
  const { error } = await getSupabase().from('custom_fields').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.sendStatus(204);
});

export default router;
