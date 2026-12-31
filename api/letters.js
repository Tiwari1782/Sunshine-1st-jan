import { neon } from '@neondatabase/serverless';
import { randomBytes } from 'node:crypto';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const sql = neon(process.env.DATABASE_URL);
    await sql`CREATE TABLE IF NOT EXISTS letters (
      id text PRIMARY KEY, recipient text NOT NULL, sender text NOT NULL,
      message text NOT NULL, opens_at timestamptz NOT NULL)`;

    if (req.method === 'POST') {
      const { recipient, sender, message, opensAt } = req.body || {};
      const ok = (v, n) => typeof v === 'string' && v.trim() && v.length <= n;
      if (!ok(recipient, 60) || !ok(sender, 60) || !ok(message, 3000) || isNaN(Date.parse(opensAt)))
        return res.status(400).json({ error: 'Fill in every field.' });
      const id = randomBytes(12).toString('base64url');
      await sql`INSERT INTO letters VALUES (${id}, ${recipient}, ${sender}, ${message}, ${opensAt})`;
      return res.status(201).json({ id });
    }

    const [row] = await sql`SELECT * FROM letters WHERE id = ${String(req.query.id || '')}`;
    if (!row) return res.status(404).json({ error: 'No letter at this link.' });
    const open = Date.now() >= new Date(row.opens_at).getTime();
    // The message never leaves the server before the unlock time.
    res.json({ recipient: row.recipient, sender: row.sender, opensAt: row.opens_at,
      now: Date.now(), message: open ? row.message : null });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Something broke. Try again.' });
  }
}
