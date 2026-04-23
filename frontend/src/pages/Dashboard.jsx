import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";

const API = "http://127.0.0.1:5001";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, open: 0, in_progress: 0, resolved: 0, critical: 0 });

  useEffect(() => {
    axios.get(`${API}/api/stats`)
      .then(res => setStats(res.data))
      .catch(() => {});
  }, []);

  const roleIcon = { staff: "fa-hospital-user", technician: "fa-user-cog", admin: "fa-user-shield" };
  const roleLabel = { staff: "Hospital Staff", technician: "IT Technician", admin: "Administrator" };

  return (
    <Layout>
      <div className="welcome-banner">
        <i className={`fas ${roleIcon[user.role]}`}></i>
        <div>
          <h2>Welcome back, {user.full_name}!</h2>
          <p>Logged in as <strong>{roleLabel[user.role]}</strong>{user.department ? ` — ${user.department}` : ""}</p>
        </div>
      </div>

      <div className="quick-stats">
        <div className="stat-card">
          <div className="stat-icon open"><i className="fas fa-clock"></i></div>
          <div className="stat-info"><h3>{stats.open}</h3><p>Open Tickets</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon progress"><i className="fas fa-sync-alt"></i></div>
          <div className="stat-info"><h3>{stats.in_progress}</h3><p>In Progress</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon resolved"><i className="fas fa-check-circle"></i></div>
          <div className="stat-info"><h3>{stats.resolved}</h3><p>Resolved</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon critical"><i className="fas fa-exclamation-circle"></i></div>
          <div className="stat-info"><h3>{stats.critical}</h3><p>Critical</p></div>
        </div>
      </div>

      <div className="quick-actions-panel">
        <h2><i className="fas fa-bolt"></i> Quick Actions</h2>
        <div className="action-buttons">
          {user.role === "staff" && (
            <button className="action-btn primary" onClick={() => navigate("/tickets/create")}>
              <i className="fas fa-plus"></i> Create New Ticket
            </button>
          )}
          <button className="action-btn secondary" onClick={() => navigate("/my-tickets")}>
            <i className="fas fa-list"></i> My Tickets
          </button>
          {(user.role === "technician" || user.role === "admin") && (
            <button className="action-btn warning" onClick={() => navigate("/all-tickets")}>
              <i className="fas fa-tasks"></i> All Tickets
            </button>
          )}
          {user.role === "admin" && (
            <button className="action-btn success" onClick={() => navigate("/manage-users")}>
              <i className="fas fa-users"></i> Manage Users
            </button>
          )}
        </div>
      </div>
    </Layout>
  );
}
