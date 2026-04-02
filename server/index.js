import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

import webhookRouter from './routes/webhook.js';
import contactsRouter from './routes/contacts.js';
import messagesRouter from './routes/messages.js';
import sendRouter from './routes/send.js';
import fieldsRouter from './routes/fields.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// API Routes
app.use('/webhook', webhookRouter);
app.use('/api/contacts', contactsRouter);
app.use('/api/messages', messagesRouter);
app.use('/api/send', sendRouter);
app.use('/api/fields', fieldsRouter);

// Serve React build in production
const clientDist = join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('*', (req, res) => {
  res.sendFile(join(clientDist, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 WhatsCRM server running on port ${PORT}`);
});
