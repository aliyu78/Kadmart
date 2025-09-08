import express from "express";
import pool from "../db.js";

const router = express.Router();

// Get all products
router.get("/", async (req, res) => {
  const result = await pool.query("SELECT * FROM products");
  res.json(result.rows);
});

// Add product
router.post("/", async (req, res) => {
  try {
    const { name, price, img, category, seller } = req.body;
    const result = await pool.query(
      "INSERT INTO products (name, price, img, category, seller) VALUES ($1,$2,$3,$4,$5) RETURNING *",
      [name, price, img, category, seller]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete product
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM products WHERE id=$1", [id]);
  res.json({ success: true });
});

export default router;
