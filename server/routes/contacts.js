import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();
const getSupabase = () =>
  createClient(process.env.SUPABASE_URL || 'http://placeholder', process.env.SUPABASE_KEY || 'placeholder');

router.get('/', async (req, res) => {
  const { data, error } = await getSupabase()
    .from('contacts').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.get('/:id', async (req, res) => {
  const { data, error } = await getSupabase()
    .from('contacts').select('*').eq('id', req.params.id).single();
  if (error) return res.status(404).json({ error: 'Contact not found' });
  res.json(data);
});

router.post('/', async (req, res) => {
  const { data, error } = await getSupabase()
    .from('contacts').insert(req.body).select().single();
  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
});

router.patch('/:id', async (req, res) => {
  const { data, error } = await getSupabase()
    .from('contacts').update(req.body).eq('id', req.params.id).select().single();
  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

router.delete('/:id', async (req, res) => {
  const { error } = await getSupabase().from('contacts').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.sendStatus(204);
});

export default router;
