import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Profile.css";

/**
 * Professional Profile component
 * - Expects backend at process.env.REACT_APP_API_URL or default http://localhost:4000
 * - Auth token read from localStorage key 'auth-token'
 *
 * Replace editHandler / logoutHandler with actual app logic as needed.
 */
const apiBase = process.env.REACT_APP_API_URL || "http://localhost:4000";

const Skeleton = () => (
  <div className="profile-card skeleton" aria-hidden>
    <div className="profile-head">
      <div className="avatar shimmer" />
      <div className="meta">
        <div className="s-line short shimmer" />
        <div className="s-line medium shimmer" />
      </div>
    </div>

    <div className="profile-body">
      <div className="s-line long shimmer" />
      <div className="s-grid">
        <div className="s-line small shimmer" />
        <div className="s-line small shimmer" />
      </div>

      <div className="s-line long shimmer" />
      <div className="s-line long shimmer" />
    </div>
  </div>
);

export default function Profile() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [copyMsg, setCopyMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    const fetchProfile = async () => {
      setLoading(true);
      setErr(null);

      try {
        const token = localStorage.getItem("auth-token");
        if (!token) {
          throw new Error("Not authenticated. Please login.");
        }

        const res = await axios.get(`${apiBase}/getuser`, {
          headers: { "auth-token": token },
        });

        if (!cancelled) {
          setUserData(res.data);
          setLoading(false);
        }
      } catch (error) {
        if (!cancelled) {
          setErr(
            error.response?.data?.message ||
              error.message ||
              "Failed to load profile"
          );
          setLoading(false);
        }
      }
    };

    fetchProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  const copyToClipboard = async (text, label = "Copied") => {
    try {
      await navigator.clipboard.writeText(String(text));
      setCopyMsg(`${label} ✓`);
      setTimeout(() => setCopyMsg(""), 1800);
    } catch {
      setCopyMsg("Copy failed");
      setTimeout(() => setCopyMsg(""), 1800);
    }
  };

  const logoutHandler = () => {
    // Replace with your app's logout logic
    localStorage.removeItem("auth-token");
    window.location.reload();
  };

  const editHandler = () => {
    // Hook for edit profile
    alert("Edit profile clicked — wire this to your edit flow.");
  };

  if (loading) {
    return (
      <div className="profile-root">
        <Skeleton />
      </div>
    );
  }

  if (err) {
    return (
      <div className="profile-root">
        <div className="profile-card error">
          <div className="error-body">
            <h3>Unable to load profile</h3>
            <p className="muted">{err}</p>
            <div className="actions-row">
              <button
                className="btn btn-primary"
                onClick={() => {
                  setLoading(true);
                  setErr(null);
                  setUserData(null);
                  // refetch by re-running effect: simple approach is reload
                  window.location.reload();
                }}
              >
                Retry
              </button>
              <button className="btn" onClick={logoutHandler}>
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Prepare display values
  const joinedOn = userData?.date
    ? new Date(userData.date).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";
  const username = userData?.username || "User";
  const userId = userData?.id ?? userData?._id ?? "—";
  const email = userData?.email ?? "—";

  // avatar initials
  const initials = username
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="profile-root">
      <div className="profile-card" role="region" aria-label="User profile">
        <div className="profile-head">
          <div className="avatar" title={username} aria-hidden>
            {userData?.avatarUrl ? (
              <img src={userData.avatarUrl} alt={`${username} avatar`} />
            ) : (
              <span className="initials">{initials}</span>
            )}
          </div>

          <div className="meta">
            <h2 className="name">{username}</h2>
            <div className="sub muted">Joined {joinedOn}</div>
          </div>

          <div className="head-actions">
            <button className="icon-btn" onClick={editHandler} title="Edit profile">
              ✏️
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => copyToClipboard(userId, "User ID copied")}
              title="Copy user id"
            >
              ID #{String(userId).slice(0, 8)}
            </button>
            <button className="btn" onClick={logoutHandler}>
              Sign out
            </button>
          </div>
        </div>

        <div className="profile-body">
          <div className="row">
            <div className="label">Email</div>
            <div className="value">
              <div className="val-text">{email}</div>
              <div className="val-actions">
                <button
                  className="btn-sm"
                  onClick={() => copyToClipboard(email, "Email copied")}
                >
                  Copy
                </button>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="label">User ID</div>
            <div className="value">
              <div className="val-text monospace">#{userId}</div>
              <div className="val-actions">
                <button
                  className="btn-sm"
                  onClick={() => copyToClipboard(userId, "User ID copied")}
                >
                  Copy
                </button>
              </div>
            </div>
          </div>

          {/* Add any other fields you want to show */}
          {/* Example: phone, address, orders, profile settings etc. */}

          <div className="profile-footer">
            <div className="muted small">{copyMsg}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
