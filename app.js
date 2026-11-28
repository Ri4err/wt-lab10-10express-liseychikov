const express = require("express");
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

const pool = require("./db");

app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS current_time");

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Ошибка подключения к бд" });
  }
});

app.get("/api/tasks", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        "Id",
        "Name",
        "Category",
        "Price",
        "IsAvaliable",
        "Description"
      FROM "Tasks"
      ORDER BY "Id"
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Ошибка получения задач"
    });
  }
});

app.get("/api/tasks/search", async (req, res) => {
  try {
    const name = req.query.name || "";
    const result = await pool.query(
      `
      SELECT
        "Id",
        "Name",
        "Category",
        "Price",
        "IsAvaliable",
        "Description"
      FROM "Tasks"
      WHERE "Name" ILIKE $1
      ORDER BY "Id"
      `,
      [`%${name}%`]
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Ошибка поиска" });
  }
});

app.get("/api/tasks/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Некорректный идентификатор задачи"
      });
    }

    const result = await pool.query(
      `
      SELECT
        "Id",
        "Name",
        "Category",
        "Price",
        "IsAvaliable",
        "Description"
      FROM "Tasks"
      WHERE "Id" = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Задача не найдена"
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Ошибка получения задачи"
    });
  }
});

app.post("/api/tasks", async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      isAvaliable,
      description
    } = req.body;

    if (
      !name ||
      !category ||
      price === undefined ||
      Number.isNaN(Number(price)) ||
      Number(price) < 0 ||
      typeof isAvaliable !== "boolean"
    ) {
      return res.status(400).json({
        error: "Некорректные данные задачи"
      });
    }

    const result = await pool.query(
      `
      INSERT INTO "Tasks" (
        "Name",
        "Category",
        "Price",
        "IsAvaliable",
        "Description"
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
      `,
      [
        name,
        category,
        Number(price),
        isAvaliable,
        description ?? null
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Ошибка создания задачи"
    });
  }
});

app.put("/api/tasks/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Некорректный идентификатор задачи"
      });
    }

    const {
      name,
      category,
      price,
      isAvaliable,
      description
    } = req.body;

    const result = await pool.query(
      `
      UPDATE "Tasks"
      SET
        "Name" = $1,
        "Category" = $2,
        "Price" = $3,
        "IsAvaliable" = $4,
        "Description" = $5
      WHERE "Id" = $6
      RETURNING *
      `,
      [
        name,
        category,
        price,
        isAvaliable ?? true,
        description ?? null,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Задача не найдена"
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Ошибка изменения задачи"
    });
  }
});

app.delete("/api/tasks/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Некорректный идентификатор задачи"
      });
    }

    const result = await pool.query(
      `
      DELETE FROM "Tasks"
      WHERE "Id" = $1
      RETURNING *
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Задача не найдена"
      });
    }

    res.json({
      message: "Задача удалена",
      task: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Ошибка удаления задачи"
    });
  }
});

app.get("/", (req, res) => {
  res.send("Express работает!");
});


app.get("/api/info", (req, res) => {
  res.json({
    application: "Web Technologies",
    technology: "Node.js + Express",
    database: "PostgreSQL"
  });
});

app.post("/api/test", (req, res) => {
  res.json({ message: "Данные получены", data: req.body });
});

app.use((req,res)=>
{
  res.status(404).json({error:"Маршрут не найден"});
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Server started on port ${port}`);
});