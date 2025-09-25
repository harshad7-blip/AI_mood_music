// client/src/App.js
// Frontend for AI Mood-Based Playlist Generator
// Written with React. Keeping it simple (no fancy state mgmt libs)

import React, { useState } from "react";

function App() {
  const [mood, setMood] = useState("");
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(false);

  const generatePlaylist = async () => {
    if (!mood) return; // don’t send empty moods
    setLoading(true);
    setPlaylist(null);

    try {
      // Step 1: ask backend to interpret mood
      const moodRes = await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood }),
      });
      const { interpreted } = await moodRes.json();

      // Step 2: ask backend for a Spotify playlist
      const playlistRes = await fetch("/api/playlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interpreted }),
      });

      const data = await playlistRes.json();
      setPlaylist(data.playlists?.items?.[0]); // just grab the first one
    } catch (err) {
      console.error("Error generating playlist", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>🎶 AI Mood Playlist Generator</h1>
      <p>Type your mood and I’ll try to find you a matching playlist.</p>

      <input
        type="text"
        placeholder="e.g. chill evening, workout, focus"
        value={mood}
        onChange={(e) => setMood(e.target.value)}
        style={{ padding: "0.5rem", width: "250px" }}
      />
      <button
        onClick={generatePlaylist}
        style={{ marginLeft: "10px", padding: "0.5rem 1rem" }}
      >
        {loading ? "Loading..." : "Generate"}
      </button>

      {playlist && (
        <div style={{ marginTop: "2rem" }}>
          <h2>{playlist.name}</h2>
          {playlist.images?.[0] && (
            <img
              src={playlist.images[0].url}
              alt="cover"
              width="200"
              style={{ borderRadius: "8px" }}
            />
          )}
          <p>
            <a
              href={playlist.external_urls.spotify}
              target="_blank"
              rel="noreferrer"
            >
              Open in Spotify
            </a>
          </p>
        </div>
      )}
    </div>
  );
}

export default App;
