import { Router } from 'express';
import supabaseAdmin from '../supabase';

const router = Router();

router.get('/db-stats', async (req, res) => {
  try {
    const tables = ['ads', 'accounts', 'admins'];
    const result: Record<string, any> = {};
    for (const t of tables) {
      try {
        const { data, error, count } = await supabaseAdmin.from(t).select('id', { count: 'estimated' });
        if (error) {
          result[t] = { error: error.message };
        } else {
          result[t] = { count: Array.isArray(data) ? data.length : 0 };
        }
      } catch (e: any) {
        result[t] = { error: e?.message || String(e) };
      }
    }
    return res.json({ ok: true, stats: result });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
