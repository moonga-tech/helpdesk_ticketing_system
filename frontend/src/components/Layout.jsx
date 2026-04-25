import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout({ children, activeSection }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const roleLabel = { staff: "Hospital Staff", technician: "IT Technician", admin: "Administrator" };
  const roleIcon  = { staff: "fa-hospital-user", technician: "fa-user-cog", admin: "fa-user-shield" };

  return (
    <div className="app-wrapper">
      <header className="header">
        <div className="logo">
          <i className="fas fa-tools"></i>
          <div>
            <h1>HOSPITAL IT TICKETING SYSTEM</h1>
            <p>ICT Problem Reporting &amp; Tracking System</p>
          </div>
        </div>
        <div className="header-info">
          <div className="user-info">
            <i className={`fas ${roleIcon[user.role]}`}></i>
            <span>{user.full_name} &bull; {roleLabel[user.role]}</span>
          </div>
          <button className="header-btn" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </header>

      <div className="container">
        <nav className="sidebar">
          <div className="nav-section">
            <h3><i className="fas fa-home"></i> Main Menu</h3>
            <NavLink to="/dashboard" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
              <i className="fas fa-tachometer-alt"></i> Dashboard
            </NavLink>
            {user.role === "staff" && (
              <NavLink to="/tickets/create" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
                <i className="fas fa-plus-circle"></i> Create New Ticket
              </NavLink>
            )}
            <NavLink to="/my-tickets" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
              <i className="fas fa-ticket-alt"></i> My Tickets
            </NavLink>
            {(user.role === "technician" || user.role === "admin") && (
              <NavLink to="/all-tickets" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
                <i className="fas fa-tasks"></i> All Tickets
              </NavLink>
            )}
          </div>

          {user.role === "admin" && (
            <div className="nav-section">
              <h3><i className="fas fa-cog"></i> Administration</h3>
              <NavLink to="/manage-users" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
                <i className="fas fa-users"></i> Manage Users
              </NavLink>
            </div>
          )}

          <div className="nav-section">
            <h3><i className="fas fa-filter"></i> Quick Filters</h3>
            <NavLink to="/all-tickets?status=Open" className="nav-link">
              <i className="fas fa-clock"></i> Open Tickets
            </NavLink>
            <NavLink to="/all-tickets?priority=Critical" className="nav-link">
              <i className="fas fa-exclamation-triangle"></i> Critical
            </NavLink>
            <NavLink to="/all-tickets?status=In Progress" className="nav-link">
              <i className="fas fa-sync-alt"></i> In Progress
            </NavLink>
          </div>
        </nav>

        <main className="main-content">{children}</main>
      </div>

      <footer className="footer">
        <p>HOSPITAL IT TICKETING SYSTEM &bull; For ICT Issue Reporting &bull; Version 1.0</p>
      </footer>
    </div>
  );
}
