import { Router } from "express";
import { db, investorsTable, withdrawalsTable, notificationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/investors", async (req, res) => {
  try {
    const rows = await db.select().from(investorsTable).orderBy(desc(investorsTable.id));
    res.json(rows.map(r => ({ ...r, password: undefined })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to load investors" });
  }
});

router.post("/investors/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const [investor] = await db
      .select()
      .from(investorsTable)
      .where(eq(investorsTable.username, username))
      .limit(1);
    if (!investor || investor.password !== password) {
      return res.status(401).json({ error: "بيانات الدخول غير صحيحة" });
    }
    const { password: _pw, ...safe } = investor;
    res.json(safe);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});

router.post("/investors", async (req, res) => {
  try {
    const [row] = await db.insert(investorsTable).values(req.body).returning();
    const { password: _pw, ...safe } = row;
    res.status(201).json(safe);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to create investor" });
  }
});

router.patch("/investors/:id", async (req, res) => {
  try {
    const [row] = await db
      .update(investorsTable)
      .set(req.body)
      .where(eq(investorsTable.id, Number(req.params.id)))
      .returning();
    const { password: _pw, ...safe } = row;
    res.json(safe);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update investor" });
  }
});

router.delete("/investors/:id", async (req, res) => {
  try {
    await db.delete(investorsTable).where(eq(investorsTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to delete investor" });
  }
});

router.post("/withdraw", async (req, res) => {
  try {
    const [row] = await db.insert(withdrawalsTable).values(req.body).returning();
    await db.insert(notificationsTable).values({
      type: "withdrawal",
      title: "طلب سحب جديد 💸",
      content: `طلب سحب: ${req.body.amount} ${req.body.currency} عبر ${req.body.method}`,
      read: false,
    });
    res.status(201).json(row);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to process withdrawal" });
  }
});

export default router;
