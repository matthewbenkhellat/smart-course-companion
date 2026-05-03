//This imports Express
const express = require("express");
//creates a router object : mini server for routes
//Instead of putting all routes in server.js, we separate them.
const router = express.Router();
//Imports the controller file
const authController = require("../controllers/auth");

//When the server receives a POST request
// /auth/register run the register function from controller/auth.js
router.post("/register", authController.register);
router.post("/login", authController.login);

//This exports the router so server.js can use it
module.exports = router;