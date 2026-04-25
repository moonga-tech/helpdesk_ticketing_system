import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const DEPARTMENTS = [
  "Outpatient Department (OPD)",
  "Inpatient Department (IPD)",
  "Emergency & Casualty",
  "Maternity & Labour Ward",
  "Paediatrics Ward",
  "Surgical Ward",
  "Medical Ward",
  "Intensive Care Unit (ICU)",
  "Theatre / Operating Room",
  "Radiology & Imaging",
  "Laboratory",
  "Pharmacy",
  "Physiotherapy",
  "Dental",
  "Nutrition & Dietetics",
  "Medical Records",
  "Administration",
  "Finance & Accounts",
  "Human Resources",
  "Procurement & Stores",
  "Maintenance & Engineering",
  "Security",
  "Other",
];

export default function RegisterStaff() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "", email: "", department: "", password: "", confirm_password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await register({ ...form, role: "staff" });
      navigate("/login", { state: { message: "Account created! Please sign in." } });
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed. Please try again.");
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
          <i className="fas fa-hospital-user"></i>
          <h2>Staff Registration</h2>
          <p>Create an account to report ICT issues</p>
        </div>

        {error && <div className="auth-error"><i className="fas fa-exclamation-circle"></i> {error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label><i className="fas fa-user"></i> Full Name</label>
            <input type="text" name="full_name" value={form.full_name} onChange={handleChange} placeholder="e.g. John Banda" required />
          </div>

          <div className="form-group">
            <label><i className="fas fa-envelope"></i> Email Address</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="your.email@hospital.org" required />
          </div>

          <div className="form-group">
            <label><i className="fas fa-building"></i> Department</label>
            <select name="department" value={form.department} onChange={handleChange} required>
              <option value="">-- Select Department --</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><i className="fas fa-lock"></i> Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min. 6 characters" required />
            </div>
            <div className="form-group">
              <label><i className="fas fa-lock"></i> Confirm Password</label>
              <input type="password" name="confirm_password" value={form.confirm_password} onChange={handleChange} placeholder="Repeat password" required />
            </div>
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? <><i className="fas fa-spinner fa-spin"></i> Creating Account...</> : <><i className="fas fa-user-plus"></i> Create Staff Account</>}
          </button>
        </form>

        <div className="auth-links">
          <p>Already have an account? <Link to="/login">Sign In</Link></p>
          <p>IT Support staff? <Link to="/register/it">Register as IT Staff</Link></p>
        </div>
      </div>

      <footer className="auth-footer">
        <p>HOSPITAL IT TICKETING SYSTEM &bull; For ICT Issue Reporting &bull; Version 1.0</p>
      </footer>
    </div>
  );
}
