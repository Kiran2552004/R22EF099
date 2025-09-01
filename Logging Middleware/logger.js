const axios = require("axios");
require("dotenv").config();

const ACCESS_TOKEN = process.env.ACCESS_TOKEN;

// Middleware for logging each request
const logger = async (req, res, next) => {
  try {
    await axios.post(
      "http://20.244.56.144/evaluation-service/logs",
      {
        stack: "backend",
        level: "info",
        package: "middleware",
        message: `${req.method} ${req.originalUrl} called`,
      },
      {
        headers: {
          Authorization: `Bearer ${ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (err) {
    console.error("Logging failed:", err.message);
  }
  next();
};

// Helper for manual logs inside routes
const log = async (stack, level, pkg, message) => {
  try {
    await axios.post(
      "http://20.244.56.144/evaluation-service/logs",
      { stack, level, package: pkg, message },
      {
        headers: {
          Authorization: `Bearer ${ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (err) {
    console.error("Manual log failed:", err.message);
  }
};

module.exports = { logger, log };
