import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";

const API = "http://127.0.0.1:5001";

const CATEGORIES = [
  "Computer Hardware", "Printer & Copier", "Network & Internet",
  "SmartCare / DHIS2", "HMIS System", "Email Issues",
  "Account & Password", "Software / Application", "Other"
];

export default function CreateTicket() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", category: "", description: "", priority: "Medium" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post(`${API}/api/tickets`, form);
      navigate(`/tickets/${res.data.ticket_id}`, { state: { success: "Ticket submitted successfully!" } });
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit ticket.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <i className="fas fa-arrow-left"></i> Back
        </button>
      </div>

      <div className="form-container">
        <div className="form-header">
          <h2><i className="fas fa-plus-circle"></i> Create New Ticket</h2>
          <p>Fill in the details below to report an ICT issue</p>
        </div>

        {error && <div className="alert alert-error"><i className="fas fa-exclamation-circle"></i> {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h3><i className="fas fa-info-circle"></i> Issue Details</h3>

            <div className="form-group">
              <label>Issue Title <span className="required">*</span></label>
              <input
                type="text" name="title" value={form.title}
                onChange={handleChange} placeholder="Brief title of the issue" required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Category <span className="required">*</span></label>
                <select name="category" value={form.category} onChange={handleChange} required>
                  <option value="">-- Select Category --</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Priority <span className="required">*</span></label>
                <select name="priority" value={form.priority} onChange={handleChange} required>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Description <span className="required">*</span></label>
              <textarea
                name="description" value={form.description} onChange={handleChange}
                rows={6} placeholder="Describe the issue in detail — what happened, when it started, what you have tried..." required
              />
            </div>
          </div>

          <div className="info-boxes">
            <div className="info-box category-info">
              <h4><i className="fas fa-list"></i> Categories</h4>
              <ul>{CATEGORIES.map(c => <li key={c}>{c}</li>)}</ul>
            </div>
            <div className="info-box priority-info">
              <h4><i className="fas fa-exclamation-triangle"></i> Priority Guide</h4>
              <p><strong>Low</strong> — Minor inconvenience, can wait</p>
              <p><strong>Medium</strong> — Affects work but has workaround</p>
              <p><strong>High</strong> — Significantly impacts operations</p>
              <p><strong>Critical</strong> — System down, urgent response needed</p>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-submit-form" disabled={loading}>
              {loading ? <><i className="fas fa-spinner fa-spin"></i> Submitting...</> : <><i className="fas fa-paper-plane"></i> Submit Ticket</>}
            </button>
            <button type="button" className="btn-cancel" onClick={() => navigate(-1)}>
              <i className="fas fa-times"></i> Cancel
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
