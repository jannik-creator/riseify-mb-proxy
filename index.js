const express = require("express");
const app = express();
const PORT = process.env.PORT || 3001;

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  next();
});

// Proxy endpoint: /mb?path=/ws/2/recording/?query=...
app.get("/mb", async (req, res) => {
  const path = req.query.path;
  if (!path) return res.status(400).json({ error: "missing path" });

  try {
    const url = `https://musicbrainz.org${path}`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Riseify/1.0 (riseify-one.vercel.app)",
        "Accept": "application/json",
      },
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`MB Proxy running on port ${PORT}`));
