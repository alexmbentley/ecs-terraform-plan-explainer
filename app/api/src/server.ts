import express from 'express';
import { countChanges } from './rules.js';

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(express.json({ limit: '5mb'}));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/summary', (req, res) => {
  if (!req.body?.format_version) {
    res.status(400).json({ error: "That doesn't look like a terrform plan"});
    return;
  }
  const counts = countChanges(req.body);
  res.json({ counts });
});

app.listen(port, () => console.log(`API listening on ${port}`));