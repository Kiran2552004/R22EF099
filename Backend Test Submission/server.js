const express = require("express");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(express.json()); // ✅ parse JSON bodies

// In-memory store
let linkRepository = {};

// Helper: expiry calculator
function calculateExpiry(validityInMins) {
  const minutes = Number.isInteger(validityInMins) ? validityInMins : 30;
  return new Date(Date.now() + minutes * 60 * 1000);
}

// ✅ Create short URL
app.post("/shorturls", (req, res) => {
  console.log("Request body:", req.body); // Debug

  const { url, validity, shortcode } = req.body;
  if (!url) {
    return res.status(400).json({ message: "Invalid request: URL field missing" });
  }

  let shortCode = shortcode || uuidv4().substring(0, 6);
  if (linkRepository[shortCode]) {
    return res.status(400).json({ message: "Shortcode already exists, try again" });
  }

  const expiryDate = calculateExpiry(validity);

  linkRepository[shortCode] = {
    originalUrl: url,
    createdAt: new Date(),
    expiry: expiryDate,
    clicks: []
  };

  return res.status(201).json({
    shortLink: `http://localhost:3000/${shortCode}`,
    expiry: expiryDate.toISOString()
  });
});

// ✅ Get stats
app.get("/shorturls/:shortcode", (req, res) => {
  const { shortcode } = req.params;
  const entry = linkRepository[shortcode];

  if (!entry) {
    return res.status(404).json({ message: "Shortcode not found" });
  }

  return res.json({
    originalUrl: entry.originalUrl,
    createdAt: entry.createdAt,
    expiry: entry.expiry,
    totalClicks: entry.clicks.length,
    clicks: entry.clicks
  });
});

// ✅ Redirect
app.get("/:shortcode", (req, res) => {
  const { shortcode } = req.params;
  const entry = linkRepository[shortcode];

  if (!entry) {
    return res.status(404).json({ message: "Shortcode not found" });
  }
  if (new Date() > entry.expiry) {
    return res.status(410).json({ message: "This link has expired" });
  }

  entry.clicks.push({
    timestamp: new Date(),
    referrer: req.get("Referer") || "direct",
    location: "Unknown"
  });

  return res.redirect(entry.originalUrl);
});

// Start server
app.listen(3000, () => {
  console.log("✅ URL Shortener running on http://localhost:3000");
});
