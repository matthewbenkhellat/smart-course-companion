// import required packages
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth");
const studentRoutes = require("./routes/student");
const instructorRoutes = require("./routes/instructor");

// create express app
const app = express();

// enable cors and json parsing
app.use(cors());
app.use(express.json());

//All routes in auth.js start with /aut
app.use("/auth", authRoutes);

// student routes for courses, assessments, and dashboard
app.use("/api/student", studentRoutes);
app.use("/api/instructor", instructorRoutes);
// start server
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});