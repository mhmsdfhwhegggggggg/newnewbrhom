import { Router } from "express";
import { pool } from "../lib/pgPool";

const router = Router();

router.get("/notifications", async (_req, res) => {
  try {
    const result = await pool.query("SELECT * FROM notifications ORDER BY created_at DESC");
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "فشل في جلب الإشعارات" });
  }
});

router.post("/notifications", async (req, res) => {
  try {
    const d = req.body;
    const result = await pool.query(
      `INSERT INTO notifications (type, title, content, investor_id, read) VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [d.type, d.title, d.content, d.investorId || null, false]
    );
    res.status(201).json(result.rows[0]);
  } catch {
    res.status(500).json({ error: "فشل في إضافة الإشعار" });
  }
});

router.patch("/notifications/:id/read", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await pool.query("UPDATE notifications SET read = true WHERE id = $1", [id]);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "فشل في تحديث الإشعار" });
  }
});

router.delete("/notifications/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await pool.query("DELETE FROM notifications WHERE id = $1", [id]);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "فشل في حذف الإشعار" });
  }
});

export default router;
