import { Router } from "express";
import { db, settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/settings", async (req, res) => {
  try {
    let [row] = await db.select().from(settingsTable).limit(1);
    if (!row) {
      [row] = await db.insert(settingsTable).values({}).returning();
    }
    res.json(row);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to load settings" });
  }
});

router.patch("/settings", async (req, res) => {
  try {
    let [row] = await db.select().from(settingsTable).limit(1);
    if (!row) {
      [row] = await db.insert(settingsTable).values({}).returning();
    }
    const [updated] = await db
      .update(settingsTable)
      .set(req.body)
      .where(eq(settingsTable.id, row.id))
      .returning();
    res.json(updated);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update settings" });
  }
});

router.get("/rates", (_req, res) => {
  res.json({ rates: { SAR: 3.75, AED: 3.67, KWD: 0.31, QAR: 3.64, OMR: 0.385, BHD: 0.376 } });
});

export default router;
