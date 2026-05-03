//This file does authentication
// Register:Get user input,Hash password,Save to DB
//Login:Find user,Compare password,Allow or reject

// This imports the database and bcrypt for hashing passwords
const db = require("../db/database");
const bcrypt = require("bcrypt");

// This creates a function forregister
// Takes request (from user) and response (sent back to client)
exports.register = (req, res) => {

  const { name, occupation, email, username, password} = req.body;

  // Hash the password using bcrypt
  // We save the hash, NOT the real password
  // Salt rounds = 10 → bcrypt mixes password 10 times
  // Each user gets a different hash even with same password
  const hash = bcrypt.hashSync(password, 10);

  db.run(
    "INSERT INTO users (name, occupation, email, username, password) VALUES ( ?, ?, ?, ?, ?)",
    [name, occupation, email, username, hash],

    // Runs after database finishes
    function (err) {

      // If error happened
      if (err) return res.send(err);

      // Response sent back to client
      res.send("User created");
    }
  );
};

// This creates a function for login
exports.login = (req, res) => {
  const { username, password } = req.body;

  db.get(
    "SELECT * FROM users WHERE username = ?",
    [username],
    (err, user) => {

      if (err) return res.json({ error: err });

      if (!user)
        return res.json({ error: "User not found" });

      const match = bcrypt.compareSync(
        password,
        user.password
      );

      if (!match)
        return res.json({ error: "Wrong password" });

      res.json({
        message: "Login ok",
        id: user.id,
        name: user.name,
        occupation: user.occupation
      });
    }
  );
};