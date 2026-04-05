import { Router } from "express";
import { db, offersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/offers", async (req, res) => {
  try {
    const rows = await db.select().from(offersTable).orderBy(desc(offersTable.pinned), desc(offersTable.createdAt));
    res.json(rows);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to load offers" });
  }
});

router.post("/offers", async (req, res) => {
  try {
    const [row] = await db.insert(offersTable).values(req.body).returning();
    res.status(201).json(row);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to create offer" });
  }
});

router.patch("/offers/:id", async (req, res) => {
  try {
    const [row] = await db
      .update(offersTable)
      .set(req.body)
      .where(eq(offersTable.id, Number(req.params.id)))
      .returning();
    res.json(row);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update offer" });
  }
});

router.delete("/offers/:id", async (req, res) => {
  try {
    await db.delete(offersTable).where(eq(offersTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to delete offer" });
  }
});

export default router;
