import React, { useState } from "react";
import "../style/login.css";
import { loginApi, accessMaster } from "../utils/api";
export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); // 🔥 VERY IMPORTANT
    setError("");
    setLoading(true);

    try {
      const res = await loginApi({
       LoginId: username,
      Password: password
      });

      
     if (res.data && (res.data.success || res.data.Success)) {
  const usernameFromApi =
    res.data.user || res.data.User || username;

  const userId =
    res.data.us_id || res.data.Us_Id || res.data.usId;

  // store user
  localStorage.setItem("username", usernameFromApi);
  localStorage.setItem("us_id", userId);

  // get access
  try {
    const accessRes = await accessMaster(userId);

    localStorage.setItem(
      "accessCodes",
      JSON.stringify(accessRes.data || [])
    );
  } catch (e) {
    console.error("Access fetch failed", e);
    localStorage.setItem("accessCodes", "[]");
  }

  onLogin();
} else {
  setError("Invalid Username or Password");
}
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-top-bar"></div>

      <div className="login-card">
        <img
         src="/RADHEPRINTLOGO_1.png"
          alt="Radhe Print"
          className="login-logo"
        />

        <h2 className="company-name">RADHE PRINT</h2>
        {/* //<p className="company-sub">SOLUTIONS PVT. LTD.</p> */}

        <h3 className="secure-text">Secured Login</h3>

        {error && <div className="error-text">{error}</div>}

        {/*  FIXED HERE */}
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <span className="icon">👤</span>
            <input
              type="text"
              placeholder="Admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="input-group">
            <span className="icon">🔑</span>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="options">
            <label>
              <input type="checkbox" /> Remember Me
            </label>
          </div>

          {/*  NO onClick NEEDED */}
          <button className="login-btn" type="submit">
            Login
          </button>

          <div className="forgot">I Forgot My Password</div>
        </form>
      </div>
    </div>
  );
}
