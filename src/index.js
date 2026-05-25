const express = require('express');
const cors = require('cors');
const db = require('./database');
const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors()); app.use(express.json());

app.get('/jobs', (req, res) => {
  const items = db.prepare('SELECT * FROM jobs ORDER BY created_at DESC').all();
  res.json(items);
});

app.get('/jobs/:id', (req, res) => {
  const item = db.prepare('SELECT * FROM jobs WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Job not found' });
  res.json(item);
});

app.post('/jobs', (req, res) => {
  const vals = [req.body.title, req.body.company, req.body.location];
  if (!vals[0] || !vals[0].toString().trim() || !vals[1] || !vals[2]) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const result = db.prepare('INSERT INTO jobs (title, company, location) VALUES (?, ?, ?)').run(vals[0], vals[1], vals[2]);
  const item = db.prepare('SELECT * FROM jobs WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(item);
});

app.put('/jobs/:id', (req, res) => {
  const item = db.prepare('SELECT * FROM jobs WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Job not found' });
  const vals = [(req.body.title !== undefined ? req.body.title : item.title), (req.body.company !== undefined ? req.body.company : item.company), (req.body.location !== undefined ? req.body.location : item.location)];
  db.prepare("UPDATE jobs SET title = ?, company = ?, location = ?, updated_at = datetime('now') WHERE id = ?").run(vals[0], vals[1], vals[2], req.params.id);
  const updated = db.prepare('SELECT * FROM jobs WHERE id = ?').get(req.params.id);
  res.json(updated);
});

app.delete('/jobs/:id', (req, res) => {
  const result = db.prepare('DELETE FROM jobs WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Job not found' });
  res.status(204).send();
});

app.listen(PORT, () => console.log(`jobs-api running on http://localhost:${PORT}`));
