import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import "./ActiveVideo.css";

const ActiveVideo = () => {
  const [activeVideo, setActiveVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0); // force reload on change
  const videoRef = useRef(null);

  const fetchActiveVideo = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get("http://localhost:4000/videos/active", { timeout: 8000 });
      // defensive: accept different shapes
      const data = res.data && (res.data.url ? res.data : (res.data.data ? res.data.data : res.data));
      const url = data?.url || data?.videoUrl || data?.src || null;

      console.log("ActiveVideo fetch result:", data);

      if (url && typeof url === "string") {
        // basic validation: no mixed content if your site is https
        if (window.location.protocol === "https:" && url.startsWith("http:")) {
          console.warn("Video URL is http on an https page (mixed content) — browser will block it.", url);
          setError("Blocked insecure video URL (mixed content). Use https URL for your video.");
          setActiveVideo(null);
        } else {
          setActiveVideo({ url, mime: guessMime(url) });
        }
      } else {
        setActiveVideo(null);
        setError("No active video configured.");
      }
    } catch (err) {
      console.error("Error fetching active video:", err);
      setActiveVideo(null);
      setError("Failed to fetch video. See console for details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveVideo();
    const interval = setInterval(fetchActiveVideo, 15000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // helper to guess common mime types from url
  const guessMime = (url) => {
    if (!url) return "video/mp4";
    const u = url.split("?")[0].split("#")[0].toLowerCase();
    if (u.endsWith(".mp4")) return "video/mp4";
    if (u.endsWith(".webm")) return "video/webm";
    if (u.endsWith(".ogg") || u.endsWith(".ogv")) return "video/ogg";
    return "video/mp4";
  };

  // video-level error handler
  const handleVideoError = (e) => {
    console.error("Video playback error event:", e);
    setError("Video failed to play. Click 'Open video' to inspect or check server CORS/headers.");
  };

  // allow manual retry
  const handleRetry = () => {
    setError(null);
    setRetryKey((k) => k + 1);
    fetchActiveVideo();
    // reload video element if present
    try { videoRef.current && videoRef.current.load(); } catch (e) {}
  };

  return (
    <div className="activevideo-container">
      <div className="activevideo-section">
        {loading && <div className="av-loading">Loading active video…</div>}

        {!loading && error && (
          <div className="av-error">
            <div>{error}</div>
            <div style={{ marginTop: 8 }}>
              <button onClick={handleRetry}>Retry</button>
              {activeVideo?.url && (
                <a href={activeVideo.url} target="_blank" rel="noopener noreferrer" style={{ marginLeft: 8 }}>
                  Open video
                </a>
              )}
            </div>
          </div>
        )}

        {!loading && !error && activeVideo && (
          // key changes when retryKey changes so browser reloads source
          <video
            key={retryKey + (activeVideo.url || "")}
            ref={videoRef}
            controls
            autoPlay
            muted
            loop
            playsInline
            crossOrigin="anonymous"
            className="activevideo-player"
            onError={handleVideoError}
          >
            <source src={activeVideo.url} type={activeVideo.mime} />
            Your browser does not support the video tag.{" "}
            <a href={activeVideo.url} target="_blank" rel="noopener noreferrer">
              Open video
            </a>
          </video>
        )}

        {!loading && !error && !activeVideo && (
          <div className="av-empty">No active video at the moment.</div>
        )}
      </div>
    </div>
  );
};

export default ActiveVideo;
