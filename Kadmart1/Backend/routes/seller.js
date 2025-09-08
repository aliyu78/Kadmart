import express from "express";
import pool from "../db.js";
import bcrypt from "bcrypt";

const router = express.Router();

// Register seller
router.post("/register", async (req, res) => {
  try {
    const { shop, username, password, phone, location, logo } = req.body;

    const hashed = await bcrypt.hash(password, 10);

    const result = await pool.query(
      "INSERT INTO sellers (shop, username, password, phone, location, logo) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *",
      [shop, username, hashed, phone, location, logo]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login seller
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await pool.query("SELECT * FROM sellers WHERE username=$1", [username]);

    if (result.rows.length === 0) return res.status(400).json({ error: "User not found" });

    const seller = result.rows[0];
    const match = await bcrypt.compare(password, seller.password);
    if (!match) return res.status(400).json({ error: "Wrong password" });

    res.json(seller);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all sellers
router.get("/", async (req, res) => {
  const result = await pool.query("SELECT * FROM sellers");
  res.json(result.rows);
});

export default router;
