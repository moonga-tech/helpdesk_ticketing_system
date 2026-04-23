import React, { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";

const API = "http://127.0.0.1:5001";

export default function ManageUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState("");
  const [error, setError] = useState("");

  const fetchUsers = () => {
    axios.get(`${API}/api/users`)
      .then(res => setUsers(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const notify = (msg, isError = false) => {
    if (isError) { setError(msg); setSuccessMsg(""); }
    else { setSuccessMsg(msg); setError(""); }
    setTimeout(() => { setSuccessMsg(""); setError(""); }, 3000);
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await axios.patch(`${API}/api/users/${userId}/role`, { role: newRole });
      notify("Role updated successfully.");
      fetchUsers();
    } catch (err) {
      notify(err.response?.data?.error || "Failed to update role.", true);
    }
  };

  const handleDelete = async (userId, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}? This cannot be undone.`)) return;
    try {
      await axios.delete(`${API}/api/users/${userId}`);
      notify("User deleted.");
      fetchUsers();
    } catch (err) {
      notify(err.response?.data?.error || "Failed to delete user.", true);
    }
  };

  const roleBadge = role => {
    const map = { staff: "badge-staff", technician: "badge-tech", admin: "badge-admin" };
    return <span className={`role-badge ${map[role]}`}>{role}</span>;
  };

  const counts = { staff: 0, technician: 0, admin: 0 };
  users.forEach(u => { if (counts[u.role] !== undefined) counts[u.role]++; });

  return (
    <Layout>
      <div className="section-card">
        <div className="section-header">
          <h2><i className="fas fa-users"></i> Manage Users</h2>
          <span className="ticket-count">{users.length} total users</span>
        </div>

        {successMsg && <div className="alert alert-success"><i className="fas fa-check-circle"></i> {successMsg}</div>}
        {error && <div className="alert alert-error"><i className="fas fa-exclamation-circle"></i> {error}</div>}

        <div className="user-stats">
          <div className="user-stat-card"><i className="fas fa-hospital-user"></i><span>{counts.staff}</span><p>Hospital Staff</p></div>
          <div className="user-stat-card"><i className="fas fa-user-cog"></i><span>{counts.technician}</span><p>Technicians</p></div>
          <div className="user-stat-card"><i className="fas fa-user-shield"></i><span>{counts.admin}</span><p>Admins</p></div>
        </div>

        {loading ? (
          <div className="loading"><i className="fas fa-spinner fa-spin"></i> Loading users...</div>
        ) : (
          <div className="table-wrapper">
            <table className="tickets-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className={u.id === currentUser.id ? "row-current-user" : ""}>
                    <td>{u.id}</td>
                    <td>
                      {u.full_name}
                      {u.id === currentUser.id && <span className="you-badge"> (You)</span>}
                    </td>
                    <td>{u.email}</td>
                    <td>{u.department || "—"}</td>
                    <td>{roleBadge(u.role)}</td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td className="action-cell">
                      {u.id !== currentUser.id ? (
                        <>
                          <select
                            value={u.role}
                            onChange={e => handleRoleChange(u.id, e.target.value)}
                            className="role-select"
                          >
                            <option value="staff">Staff</option>
                            <option value="technician">Technician</option>
                            <option value="admin">Admin</option>
                          </select>
                          <button className="btn-delete" onClick={() => handleDelete(u.id, u.full_name)}>
                            <i className="fas fa-trash"></i>
                          </button>
                        </>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
