import React, { useEffect, useState } from "react";
import "./Hero.css";
import axios from "axios";

export const Hero = () => {
  const [activeImage, setActiveImage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHeroPic = async () => {
      try {
        const response = await axios.get(
          "http://localhost:4000/api/heropics/active"
        );
        setActiveImage(response.data.imageUrl); // backend must send { imageUrl: "..." }
      } catch (error) {
        console.error("❌ Failed to fetch hero image:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHeroPic();
  }, []);

  return (
    <div className="hero">
      <div className="hero-image-wrapper">
        {loading ? (
          <div className="hero-fallback">Loading hero image...</div>
        ) : activeImage ? (
          <img src={activeImage} alt="Hero" className="hero-image" />
        ) : (
          <div className="hero-fallback">No active hero image found.</div>
        )}
      </div>
    </div>
  );
};
