import { Router } from "express";
import { pool } from "../lib/pgPool";

const router = Router();

function rowToOffer(row: Record<string, unknown>) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    time: row.time,
    views: row.views,
    pinned: row.pinned,
  };
}

router.get("/offers", async (_req, res) => {
  try {
    const result = await pool.query("SELECT * FROM offers ORDER BY pinned DESC, id DESC");
    res.json(result.rows.map(rowToOffer));
  } catch {
    res.status(500).json({ error: "فشل في جلب العروض" });
  }
});

router.post("/offers", async (req, res) => {
  try {
    const d = req.body;
    const result = await pool.query(
      `INSERT INTO offers (title, content, time, views, pinned) VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [d.title, d.content, d.time || new Date().toLocaleDateString('ar-SA'), d.views || '0', d.pinned ?? false]
    );
    res.status(201).json(rowToOffer(result.rows[0]));
  } catch {
    res.status(500).json({ error: "فشل في إضافة العرض" });
  }
});

router.patch("/offers/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const d = req.body;
    const result = await pool.query(
      `UPDATE offers SET title = COALESCE($1, title), content = COALESCE($2, content), time = COALESCE($3, time), views = COALESCE($4, views), pinned = COALESCE($5, pinned) WHERE id = $6 RETURNING *`,
      [d.title ?? null, d.content ?? null, d.time ?? null, d.views ?? null, d.pinned ?? null, id]
    );
    if (result.rows.length === 0) { res.status(404).json({ error: "العرض غير موجود" }); return; }
    res.json(rowToOffer(result.rows[0]));
  } catch {
    res.status(500).json({ error: "فشل في تحديث العرض" });
  }
});

router.delete("/offers/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await pool.query("DELETE FROM offers WHERE id = $1", [id]);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "فشل في حذف العرض" });
  }
});

export default router;
