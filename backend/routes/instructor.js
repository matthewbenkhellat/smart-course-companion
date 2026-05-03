const express = require("express");
const router = express.Router();
const db = require("../db/database");

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

async function buildCourse(courseRow) {
  const categories = await all(
    "SELECT id, name, type, weight, count FROM instructor_course_categories WHERE courseId = ? ORDER BY id ASC",
    [courseRow.id]
  );

  const sections = await all(
   "SELECT id, name, capacity FROM instructor_course_sections WHERE courseId = ? ORDER BY id ASC",
    [courseRow.id]
  );

  return {
    ...courseRow,
    categories,
    sections: sections.map((section) => ({
      id: section.id,
      name: section.name,
      enrolled: 0,
      capacity: Number(section.capacity) || 0
    }))
  };
}

async function replaceSections(courseId, sections = [], fallbackCapacity = 0) {
  await run("DELETE FROM instructor_course_sections WHERE courseId = ?", [courseId]);

  if (!Array.isArray(sections) || sections.length === 0) {
    await run(
      "INSERT INTO instructor_course_sections (courseId, name, capacity) VALUES (?, ?, ?)",
      [courseId, "A", Number(fallbackCapacity) || 0]
    );
    return;
  }

  for (const section of sections) {
    await run(
      "INSERT INTO instructor_course_sections (courseId, name, capacity) VALUES (?, ?, ?)",
      [courseId, String(section.name || "A").trim(), Number(section.capacity) || 0]
    );
  }
}

router.get("/courses", async (req, res) => {
  try {
    const courseRows = await all("SELECT * FROM instructor_courses ORDER BY id DESC");
    const courses = [];

    for (const row of courseRows) {
      courses.push(await buildCourse(row));
    }

    res.json(courses);
  } catch (err) {
    console.error("GET /courses error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

router.post("/courses", async (req, res) => {
  try {
    const {
      courseName,
      courseCode,
      term,
      maxEnrollment,
      credits,
      category,
      description,
      status,
      students,
      sections
    } = req.body;

    if (!courseName || !courseCode || !term) {
      return res.status(400).json({
        error: "courseName, courseCode, and term are required."
      });
    }

    const result = await run(
      `INSERT INTO instructor_courses
       (courseName, courseCode, term, maxEnrollment, credits, category, description, status, students)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(courseName).trim(),
        String(courseCode).trim(),
        String(term).trim(),
        Number(maxEnrollment) || 0,
        Number(credits) || 3,
        String(category || "Course").trim(),
        String(description || "").trim(),
        String(status || "Enabled").trim(),
        Number(students) || 0
      ]
    );

    await replaceSections(result.lastID, sections, maxEnrollment);

    const row = await get("SELECT * FROM instructor_courses WHERE id = ?", [result.lastID]);
    const course = await buildCourse(row);

    res.status(201).json(course);
  } catch (err) {
    console.error("POST /courses error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

router.put("/courses/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await get("SELECT * FROM instructor_courses WHERE id = ?", [id]);

    if (!existing) {
      return res.status(404).json({ error: "Course not found." });
    }

    const {
      courseName,
      courseCode,
      term,
      maxEnrollment,
      credits,
      category,
      description,
      status,
      students,
      sections
    } = req.body;

    await run(
      `UPDATE instructor_courses
       SET courseName = ?, courseCode = ?, term = ?, maxEnrollment = ?, credits = ?,
           category = ?, description = ?, status = ?, students = ?
       WHERE id = ?`,
      [
        String(courseName || existing.courseName).trim(),
        String(courseCode || existing.courseCode).trim(),
        String(term || existing.term).trim(),
        Number(maxEnrollment ?? existing.maxEnrollment) || 0,
        Number(credits ?? existing.credits) || 3,
        String(category ?? existing.category ?? "Course").trim(),
        String(description ?? existing.description ?? "").trim(),
        String(status ?? existing.status ?? "Enabled").trim(),
        Number(students ?? existing.students) || 0,
        id
      ]
    );

    if (Array.isArray(sections)) {
      await replaceSections(id, sections, maxEnrollment ?? existing.maxEnrollment);
    }

    const row = await get("SELECT * FROM instructor_courses WHERE id = ?", [id]);
    const course = await buildCourse(row);

    res.json(course);
  } catch (err) {
    console.error("PUT /courses/:id error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

router.delete("/courses/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await run("DELETE FROM instructor_courses WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /courses/:id error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

router.patch("/courses/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await run("UPDATE instructor_courses SET status = ? WHERE id = ?", [
      String(status || "Enabled").trim(),
      id
    ]);

    const row = await get("SELECT * FROM instructor_courses WHERE id = ?", [id]);

    if (!row) {
      return res.status(404).json({ error: "Course not found." });
    }

    const course = await buildCourse(row);
    res.json(course);
  } catch (err) {
    console.error("PATCH /courses/:id/status error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

router.post("/courses/:id/categories", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, weight, count } = req.body;

    if (!name || !type) {
      return res.status(400).json({ error: "name and type are required." });
    }

    const result = await run(
      `INSERT INTO instructor_course_categories (courseId, name, type, weight, count)
       VALUES (?, ?, ?, ?, ?)`,
      [id, String(name).trim(), String(type).trim(), Number(weight) || 0, Number(count) || 1]
    );

    const row = await get(
      "SELECT id, name, type, weight, count FROM instructor_course_categories WHERE id = ?",
      [result.lastID]
    );

    res.status(201).json(row);
  } catch (err) {
    console.error("POST /courses/:id/categories error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

router.put("/courses/:courseId/categories/:categoryId", async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { name, type, weight, count } = req.body;

    await run(
      `UPDATE instructor_course_categories
       SET name = ?, type = ?, weight = ?, count = ?
       WHERE id = ?`,
      [String(name).trim(), String(type).trim(), Number(weight) || 0, Number(count) || 1, categoryId]
    );

    const row = await get(
      "SELECT id, name, type, weight, count FROM instructor_course_categories WHERE id = ?",
      [categoryId]
    );

    if (!row) {
      return res.status(404).json({ error: "Category not found." });
    }

    res.json(row);
  } catch (err) {
    console.error("PUT /courses/:courseId/categories/:categoryId error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

router.delete("/courses/:courseId/categories/:categoryId", async (req, res) => {
  try {
    const { categoryId } = req.params;
    await run("DELETE FROM instructor_course_categories WHERE id = ?", [categoryId]);
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /courses/:courseId/categories/:categoryId error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;