import { Router } from "express";
import { pool } from "../lib/pgPool";

const router = Router();

router.post("/withdraw", async (req, res) => {
  try {
    const { investorId, investorName, amount, currency, method, details } = req.body;
    
    await pool.query(
      `INSERT INTO notifications (type, title, content, investor_id, read) VALUES ($1, $2, $3, $4, false)`,
      [
        'withdrawal',
        `طلب سحب جديد — ${investorName}`,
        `طلب سحب بمبلغ ${amount} ${currency} عبر ${method === 'bank' ? 'تحويل بنكي' : 'محفظة رقمية'} — ${details}`,
        investorId || null,
      ]
    );
    
    res.json({ success: true, message: 'تم إرسال طلب السحب بنجاح' });
  } catch {
    res.status(500).json({ error: "فشل في إرسال طلب السحب" });
  }
});

export default router;
