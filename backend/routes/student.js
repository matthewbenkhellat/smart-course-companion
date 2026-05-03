const express = require("express");
const router = express.Router();
const db = require("../db/database");

// get all courses
router.get("/courses", (req, res) => {
  const userId = req.query.userId;

  db.all("SELECT * FROM courses WHERE userId = ?", [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }
    res.json(rows);
  });
});

// add new course
router.post("/courses", (req, res) => {
  const { userId, name, code, instructor, term } = req.body;

  db.run(
    "INSERT INTO courses (userId, name, code, instructor, term) VALUES (?, ?, ?, ?, ?)",
    [userId, name, code, instructor, term],
    function (err) {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      res.json({
        message: "Course added",
        course: {
          id: this.lastID,
          userId,
          name,
          code,
          instructor,
          term
        }
      });
    }
  );
});

// delete course + its assessments
router.delete("/courses/:id", (req, res) => {
  const courseId = Number(req.params.id);

  // check if course exists
  db.get("SELECT * FROM courses WHERE id = ?", [courseId], (err, course) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // delete related assessments
    db.run( "DELETE FROM assessments WHERE course = ? AND userId = ?",[course.code, course.userId],(err2) => {
      if (err2) {
        return res.status(500).json({ message: err2.message });
      }

      // delete course
      db.run("DELETE FROM courses WHERE id = ?", [courseId], (err3) => {
        if (err3) {
          return res.status(500).json({ message: err3.message });
        }

        res.json({ message: "Course and related assessments deleted" });
      });
    });
  });
});

// update course
router.put("/courses/:id", (req, res) => {
  const courseId = Number(req.params.id);
  const { name, code, instructor, term } = req.body;

  db.get("SELECT * FROM courses WHERE id = ?", [courseId], (err, course) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    db.run(
      "UPDATE courses SET name = ?, code = ?, instructor = ?, term = ? WHERE id = ?",
      [name, code, instructor, term, courseId],
      function (err2) {
        if (err2) {
          return res.status(500).json({ message: err2.message });
        }

        res.json({
          message: "Course updated",
          course: { id: courseId, name, code, instructor, term }
        });
      }
    );
  });
});

// ================= ASSESSMENTS =================

// get all assessments
router.get("/assessments", (req, res) => {
  const userId = req.query.userId;

  db.all("SELECT * FROM assessments WHERE userId = ?", [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }
    res.json(rows);
  });
});

// add new assessment
router.post("/assessments", (req, res) => {
  const { userId, course, title, type, day, month, mark, total, status } = req.body;

  db.run(
    "INSERT INTO assessments (userId, course, title, type, day, month, mark, total, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [userId, course, title, type, day, month, mark || "", Number(total), status || "pending"],
    function (err) {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      res.json({
        message: "Assessment added",
        assessment: {
          id: this.lastID,
          userId,
          course,
          title,
          type,
          day,
          month,
          mark: mark || "",
          total: Number(total),
          status: status || "pending"
        }
      });
    }
  );
});

// delete assessment
router.delete("/assessments/:id", (req, res) => {
  const id = Number(req.params.id);

  db.run("DELETE FROM assessments WHERE id = ?", [id], function (err) {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    res.json({ message: "Assessment deleted" });
  });
});

// update assessment info
router.put("/assessments/:id", (req, res) => {
  const id = Number(req.params.id);
  const { title, day, month, course, type, total } = req.body;

  db.get("SELECT * FROM assessments WHERE id = ?", [id], (err, assessment) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    if (!assessment) {
      return res.status(404).json({ message: "Assessment not found" });
    }

    db.run(
      "UPDATE assessments SET title = ?, day = ?, month = ?, course = ?, type = ?, total = ? WHERE id = ?",
      [title, day, month, course, type, Number(total), id],
      function (err2) {
        if (err2) {
          return res.status(500).json({ message: err2.message });
        }

        res.json({
          message: "Assessment updated",
          assessment: { id, title, day, month, course, type, total: Number(total) }
        });
      }
    );
  });
});

// update only mark
router.put("/assessments/:id/mark", (req, res) => {
  const id = Number(req.params.id);
  const { mark } = req.body;

  db.get("SELECT * FROM assessments WHERE id = ?", [id], (err, assessment) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    if (!assessment) {
      return res.status(404).json({ message: "Assessment not found" });
    }

    // Set status based on whether a mark is provided
    const newStatus = (mark !== "" && mark !== null && mark !== undefined)
      ? "completed"
      : "pending";

    db.run(
      "UPDATE assessments SET mark = ?, status = ? WHERE id = ?",
      [mark, newStatus, id],
      function (err2) {
        if (err2) {
          return res.status(500).json({ message: err2.message });
        }

        res.json({ message: "Mark updated", status: newStatus });
      }
    );
  });
});

// toggle status (pending / completed)
router.put("/assessments/:id/toggle", (req, res) => {
  const id = Number(req.params.id);

  db.get("SELECT * FROM assessments WHERE id = ?", [id], (err, assessment) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    if (!assessment) {
      return res.status(404).json({ message: "Assessment not found" });
    }

    const newStatus = assessment.status === "completed" ? "pending" : "completed";

    db.run(
      "UPDATE assessments SET status = ? WHERE id = ?",
      [newStatus, id],
      function (err2) {
        if (err2) {
          return res.status(500).json({ message: err2.message });
        }

        res.json({ message: "Status updated" });
      }
    );
  });
});

// ================= DASHBOARD =================


router.get("/dashboard", (req, res) => {
  const userId = req.query.userId;

  db.all("SELECT * FROM courses WHERE userId = ?", [userId], (err, courses) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    db.all("SELECT * FROM assessments WHERE userId = ?", [userId], (err2, assessments) => {
      if (err2) {
        return res.status(500).json({ message: err2.message });
      }

      const totalCourses = courses.length;
      const pending = assessments.filter(a => a.status !== "completed").length;

      let sum = 0;
      let count = 0;

      assessments.forEach(a => {
        if (a.mark !== "" && a.mark !== null && Number(a.total) > 0) {
          const percentage = (Number(a.mark) / Number(a.total)) * 100;
          sum += percentage;
          count++;
        }
      });

      const average = count > 0 ? (sum / count).toFixed(1) : 0;

      res.json({
        totalCourses,
        pending,
        average
      });
    });
  });
});
module.exports = router;