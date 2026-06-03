const express = require("express");
const app = express();
const PORT = process.env.PORT || 3001;

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  next();
});

// MusicBrainz proxy
app.get("/mb", async (req, res) => {
  const path = req.query.path;
  if (!path) return res.status(400).json({ error: "missing path" });
  try {
    const url = `https://musicbrainz.org${path}`;
    const response = await fetch(url, {
      headers: { "User-Agent": "Riseify/1.0 (riseify-one.vercel.app)", "Accept": "application/json" },
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Spotify oEmbed proxy — returns cover thumbnail_url
app.get("/cover/:trackId", async (req, res) => {
  const { trackId } = req.params;
  try {
    const response = await fetch(
      `https://open.spotify.com/oembed?url=https://open.spotify.com/track/${trackId}`,
      { headers: { "Accept": "application/json" } }
    );
    const data = await response.json();
    const thumbnail = data.thumbnail_url ?? null;
    res.json({ thumbnail });
  } catch (err) {
    res.json({ thumbnail: null });
  }
});

app.get("/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));
