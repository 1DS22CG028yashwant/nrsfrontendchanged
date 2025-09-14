import React, { useState, useEffect } from 'react';
import './CSS/LoginSignup.css';
import { jwtDecode } from 'jwt-decode';
import { FaGoogle } from 'react-icons/fa';

export const LoginSignup = () => {
  const [state, setState] = useState("Login");
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    email: "",
    role: "readonly"
  });
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://localhost:4000";

  useEffect(() => {
    const token = localStorage.getItem("auth-token");
    if (token) {
      setIsLoggedIn(true);
    }

    // Check if OAuth callback sent a token
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get("token");
    if (urlToken) {
      localStorage.setItem("auth-token", urlToken);
      setIsLoggedIn(true);

      try {
        const decoded = jwtDecode(urlToken);
        const role = decoded?.user?.role || "customer";
        localStorage.setItem("role", role);
      } catch (err) {
        console.error("❌ Invalid token", err);
      }

      // Clean up query params from URL
      window.history.replaceState({}, document.title, "/");
    }
  }, []);

  const changeHandler = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleGoogleAuth = () => {
    window.location.href = `${API_BASE}/auth/google`;
  };

  const handleLogout = () => {
    localStorage.removeItem("auth-token");
    localStorage.removeItem("role");
    setIsLoggedIn(false);
    window.location.replace("/");
  };

  const login = async () => {
    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const responseData = await res.json();
      if (responseData.success && typeof responseData.token === "string") {
        localStorage.setItem("auth-token", responseData.token);
        setIsLoggedIn(true);
        window.location.replace("/");
      } else {
        alert(responseData.errors || "Login failed");
      }
    } catch (error) {
      console.error("❌ Login request failed", error);
    }
  };

  const signup = async () => {
    try {
      const res = await fetch(`${API_BASE}/signup`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-type": "application/json" },
        body: JSON.stringify(formData),
      });

      const responseData = await res.json();
      if (responseData.success && typeof responseData.token === "string") {
        localStorage.setItem("auth-token", responseData.token);
        setIsLoggedIn(true);
        window.location.replace("/");
      } else {
        alert(responseData.errors || "Signup failed");
      }
    } catch (error) {
      console.error("❌ Signup request failed", error);
    }
  };

  return (
    <div
      className="loginsignup"
      style={{
        backgroundImage: `url(/images/pattern.png)`,
        backgroundRepeat: "repeat",
        backgroundSize: "contain",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="loginsignup-container">
        <h1>{state}</h1>

        {/* --- Email / Password Form --- */}
        <div className="loginsignup-fields">
          {state === "Sign Up" && (
            <input
              name="username"
              value={formData.username}
              onChange={changeHandler}
              type="text"
              placeholder="Your Name"
              autoComplete="name"
            />
          )}
          <input
            name="email"
            value={formData.email}
            onChange={changeHandler}
            type="email"
            placeholder="Email Address"
            autoComplete="email"
          />
          <input
            name="password"
            value={formData.password}
            onChange={changeHandler}
            type="password"
            placeholder="Password"
            autoComplete={state === "Login" ? "current-password" : "new-password"}
          />
        </div>

        <button
          onClick={() => {
            state === "Login" ? login() : signup();
          }}
        >
          Proceed to Treats
        </button>

        {state === "Sign Up" ? (
          <p className="loginsignup-login">
            Already have an account?{" "}
            <span onClick={() => setState("Login")}>Login Here</span>
          </p>
        ) : (
          <p className="loginsignup-login">
            Don’t have an account?{" "}
            <span onClick={() => setState("Sign Up")}>Create one</span>
          </p>
        )}

        {/* --- Only Google Button (below fields) --- */}
        <div className="oauth-stack" style={{ marginTop: "20px" }}>
          {isLoggedIn ? (
            <button className="oauth-btn logout-btn" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <button className="oauth-btn oauth-google" onClick={handleGoogleAuth}>
              <FaGoogle className="oauth-icon" /> Continue with Google
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
