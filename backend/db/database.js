//import sqlite3 package , allows Node.js to use SQLite database
const sqlite3 = require("sqlite3");

//If database doesn't exist , SQLite creates it.
const db = new sqlite3.Database("./db/database.sqlite");

//Run database commands in order: connect,create tables,insrt data
db.serialize(() => {

  // USERS TABLE
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      occupation TEXT,
      email TEXT,
      username TEXT,
      password TEXT
    )
  `);

  // courses table
  db.run(`
  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    name TEXT,
    code TEXT,
    instructor TEXT,
    term TEXT
  )
`);

  // assessments table (linked to course by code)
  db.run(`
  CREATE TABLE IF NOT EXISTS assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    course TEXT,
    title TEXT,
    type TEXT,
    day TEXT,
    month TEXT,
    mark TEXT,
    total INTEGER,
    status TEXT
  )
`);

// instructor courses table
db.run(`
  CREATE TABLE IF NOT EXISTS instructor_courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    courseName TEXT NOT NULL,
    courseCode TEXT NOT NULL,
    term TEXT NOT NULL,
    maxEnrollment INTEGER DEFAULT 0,
    credits INTEGER DEFAULT 3,
    category TEXT DEFAULT 'Course',
    description TEXT DEFAULT '',
    status TEXT DEFAULT 'Enabled',
    students INTEGER DEFAULT 0
  )
`);

// instructor course categories table
db.run(`
  CREATE TABLE IF NOT EXISTS instructor_course_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    courseId INTEGER NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    weight REAL DEFAULT 0,
    count INTEGER DEFAULT 1,
    FOREIGN KEY (courseId) REFERENCES instructor_courses(id) ON DELETE CASCADE
  )
`);

// instructor course sections table
db.run(`
  CREATE TABLE IF NOT EXISTS instructor_course_sections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    courseId INTEGER NOT NULL,
    name TEXT NOT NULL,
    capacity INTEGER DEFAULT 0,
    FOREIGN KEY (courseId) REFERENCES instructor_courses(id) ON DELETE CASCADE
  )
`);

});

//This allows other files to use the database
module.exports = db;