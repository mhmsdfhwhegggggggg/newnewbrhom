import { Router } from "express";
import { db, packagesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/packages", async (req, res) => {
  try {
    const rows = await db.select().from(packagesTable).orderBy(desc(packagesTable.popular), packagesTable.id);
    res.json(rows);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to load packages" });
  }
});

router.post("/packages", async (req, res) => {
  try {
    const [row] = await db.insert(packagesTable).values(req.body).returning();
    res.status(201).json(row);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to create package" });
  }
});

router.patch("/packages/:id", async (req, res) => {
  try {
    const [row] = await db
      .update(packagesTable)
      .set(req.body)
      .where(eq(packagesTable.id, Number(req.params.id)))
      .returning();
    res.json(row);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update package" });
  }
});

router.delete("/packages/:id", async (req, res) => {
  try {
    await db.delete(packagesTable).where(eq(packagesTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to delete package" });
  }
});

export default router;
