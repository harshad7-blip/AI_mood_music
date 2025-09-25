// server/index.js
// Backend for AI Mood-Based Playlist Generator
// Using Express + Spotify API. Gemini integration will come later.
// NOTE: This is a quick prototype, not production-ready.

import express from "express";
import fetch from "node-fetch"; // I know node-fetch is kinda old, but easier for me here
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.json());

// quick health check route
app.get("/", (req, res) => {
  res.send("Backend is running 🎵");
});

// Gemini route (placeholder for now)
// TODO: actually connect to Gemini once API key is available
app.post("/api/mood", async (req, res) => {
  const { mood } = req.body;
  if (!mood) {
    return res.status(400).json({ error: "mood is required" });
  }

  // Right now I just echo back a fake "interpreted mood"
  res.json({ interpreted: `Playlist for: ${mood}` });
});

// Spotify integration: fetch playlists
app.post("/api/playlist", async (req, res) => {
  const { interpreted } = req.body;
  if (!interpreted) {
    return res.status(400).json({ error: "interpreted mood is required" });
  }

  try {
    // Step 1: get a token from Spotify
    const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization:
          "Basic " +
          Buffer.from(
            process.env.SPOTIFY_CLIENT_ID +
              ":" +
              process.env.SPOTIFY_CLIENT_SECRET
          ).toString("base64"),
      },
      body: "grant_type=client_credentials",
    });

    const { access_token } = await tokenRes.json();

    // Step 2: use the token to search for playlists
    const searchRes = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(
        interpreted
      )}&type=playlist&limit=1`,
      {
        headers: { Authorization: `Bearer ${access_token}` },
      }
    );

    const data = await searchRes.json();
    res.json(data);
  } catch (err) {
    console.error("Spotify API failed", err.message);
    res.status(500).json({ error: "Spotify API failed", details: err.message });
  }
});

const PORT = 5000;
// NOTE: for demo I just hardcode port 5000, could make configurable later
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
