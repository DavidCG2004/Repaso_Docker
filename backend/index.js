import express from "express";
import cors from "cors";
import { primaryPool, replicaPool } from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

function parseProduct(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const price = Number(body?.price);
  const stock = body?.stock === undefined ? 0 : Number(body.stock);

  if (!name || Number.isNaN(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
    return null;
  }
  return { name, price, stock };
}

app.get("/products", async (_req, res) => {
  try {
    const [rows] = await replicaPool.query("SELECT * FROM products ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al listar productos" });
  }
});

app.get("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "ID inválido" });
  }

  try {
    const [rows] = await replicaPool.query("SELECT * FROM products WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ error: "Producto no encontrado" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener producto" });
  }
});

app.post("/products", async (req, res) => {
  const data = parseProduct(req.body);
  if (!data) {
    return res.status(400).json({ error: "Datos inválidos (name, price >= 0, stock entero >= 0)" });
  }

  try {
    const [result] = await primaryPool.query(
      "INSERT INTO products (name, price, stock) VALUES (?, ?, ?)",
      [data.name, data.price, data.stock]
    );
    const [rows] = await primaryPool.query("SELECT * FROM products WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al crear producto" });
  }
});

app.put("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  const data = parseProduct(req.body);
  if (!Number.isInteger(id) || !data) {
    return res.status(400).json({ error: "ID o datos inválidos" });
  }

  try {
    const [result] = await primaryPool.query(
      "UPDATE products SET name = ?, price = ?, stock = ? WHERE id = ?",
      [data.name, data.price, data.stock, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: "Producto no encontrado" });
    const [rows] = await primaryPool.query("SELECT * FROM products WHERE id = ?", [id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al actualizar producto" });
  }
});

app.delete("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "ID inválido" });
  }

  try {
    const [result] = await primaryPool.query("DELETE FROM products WHERE id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "Producto no encontrado" });
    res.json({ deleted: true, id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al eliminar producto" });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`API corriendo en :${PORT}`));