import express from "express";
import pg from "pg";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 3000;
const { Pool } = pg;
const pool = new Pool({
  host: "postgres",
  port: 5432,
  database: "wander",
  user: "postgres",
  password: "postgres"
});
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json());

app.get("/api/places", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM places ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    console.error("Ошибка запроса к БД:", err);
    res.status(500).send("Server error");
  }
});

app.get("/api/places/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM places WHERE id = $1", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).send("Place not found");
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Ошибка запроса к БД:", err);
    res.status(500).send("Server error");
  }
});

app.get("/api/saved", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, s.visited
       FROM saved_places s
       JOIN places p ON p.id = s.place_id
       ORDER BY s.id DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Ошибка запроса к БД:", err);
    res.status(500).send("Server error");
  }
});

app.post("/api/saved/:id", async (req, res) => {
  try {
    await pool.query(
      "INSERT INTO saved_places (place_id) VALUES ($1) ON CONFLICT (place_id) DO NOTHING",
      [req.params.id]
    );
    res.json({ saved: true });
  } catch (err) {
    console.error("Ошибка запроса к БД:", err);
    res.status(500).send("Server error");
  }
});

app.delete("/api/saved/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM saved_places WHERE place_id = $1", [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    console.error("Ошибка запроса к БД:", err);
    res.status(500).send("Server error");
  }
});

app.patch("/api/saved/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "UPDATE saved_places SET visited = $1 WHERE place_id = $2 RETURNING *",
      [Boolean(req.body.visited), req.params.id]
    );
    res.json(result.rows[0] || null);
  } catch (err) {
    console.error("Ошибка запроса к БД:", err);
    res.status(500).send("Server error");
  }
});

app.get("/api/routes", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.id, r.name, r.created_at,
        COALESCE(
          json_agg(json_build_object(
            'id', p.id,
            'name', p.name,
            'country', p.country,
            'image', p.image
          )) FILTER (WHERE p.id IS NOT NULL),
          '[]'
        ) AS places
       FROM routes r
       LEFT JOIN route_places rp ON rp.route_id = r.id
       LEFT JOIN places p ON p.id = rp.place_id
       GROUP BY r.id
       ORDER BY r.id DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Ошибка запроса к БД:", err);
    res.status(500).send("Server error");
  }
});

app.post("/api/routes", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) return res.status(400).send("Введите название маршрута");
    const result = await pool.query(
      "INSERT INTO routes (name) VALUES ($1) RETURNING *",
      [name]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Ошибка запроса к БД:", err);
    res.status(500).send("Server error");
  }
});

app.post("/api/routes/:id/places", async (req, res) => {
  try {
    await pool.query(
      "INSERT INTO route_places (route_id, place_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [req.params.id, req.body.placeId]
    );
    res.json({ added: true });
  } catch (err) {
    console.error("Ошибка запроса к БД:", err);
    res.status(500).send("Server error");
  }
});

app.delete("/api/routes/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM routes WHERE id = $1", [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    console.error("Ошибка запроса к БД:", err);
    res.status(500).send("Server error");
  }
});

app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`Wander запущен: http://localhost:${PORT}`);
});