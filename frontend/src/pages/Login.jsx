import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-header">
        <i className="fas fa-tools"></i>
        <div>
          <h1>HOSPITAL IT TICKETING SYSTEM</h1>
          <p>ICT Problem Reporting &amp; Tracking System</p>
        </div>
      </div>

      <div className="auth-card">
        <div className="auth-card-header">
          <i className="fas fa-sign-in-alt"></i>
          <h2>Sign In</h2>
          <p>Enter your credentials to access the system</p>
        </div>

        {error && <div className="auth-error"><i className="fas fa-exclamation-circle"></i> {error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label><i className="fas fa-envelope"></i> Email Address</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="your.email@hospital.org"
              required
            />
          </div>

          <div className="form-group">
            <label><i className="fas fa-lock"></i> Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? <><i className="fas fa-spinner fa-spin"></i> Signing in...</> : <><i className="fas fa-sign-in-alt"></i> Sign In</>}
          </button>
        </form>

        <div className="auth-links">
          <p>Hospital Staff? <Link to="/register/staff">Create Staff Account</Link></p>
          <p>IT Support / Admin? <Link to="/register/it">Create IT Account</Link></p>
        </div>
      </div>

      <footer className="auth-footer">
        <p>HOSPITAL IT TICKETING SYSTEM &bull; For ICT Issue Reporting &bull; Version 1.0</p>
      </footer>
    </div>
  );
}
