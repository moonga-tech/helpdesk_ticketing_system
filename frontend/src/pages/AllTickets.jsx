import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";

const API = "http://127.0.0.1:5001";

export default function AllTickets() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: params.get("status") || "",
    priority: params.get("priority") || "",
    category: "",
    search: ""
  });

  const fetchTickets = () => {
    setLoading(true);
    const p = {};
    if (filters.status) p.status = filters.status;
    if (filters.priority) p.priority = filters.priority;
    if (filters.category) p.category = filters.category;
    if (filters.search) p.search = filters.search;
    axios.get(`${API}/api/tickets`, { params: p })
      .then(res => setTickets(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTickets(); }, []);

  const handleFilterChange = e => setFilters({ ...filters, [e.target.name]: e.target.value });

  const handleSearch = e => {
    e.preventDefault();
    fetchTickets();
  };

  return (
    <Layout>
      <div className="section-card">
        <div className="section-header">
          <h2><i className="fas fa-tasks"></i> All Tickets</h2>
          <span className="ticket-count">{tickets.length} ticket{tickets.length !== 1 ? "s" : ""}</span>
        </div>

        <div className="filter-bar extended">
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text" name="search" value={filters.search}
              onChange={handleFilterChange} placeholder="Search tickets..."
              className="search-input"
            />
            <button type="submit" className="btn-search"><i className="fas fa-search"></i></button>
          </form>
          <select name="status" value={filters.status} onChange={handleFilterChange} className="filter-select">
            <option value="">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
          <select name="priority" value={filters.priority} onChange={handleFilterChange} className="filter-select">
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
          <select name="category" value={filters.category} onChange={handleFilterChange} className="filter-select">
            <option value="">All Categories</option>
            <option value="Computer Hardware">Computer Hardware</option>
            <option value="Printer & Copier">Printer & Copier</option>
            <option value="Network & Internet">Network & Internet</option>
            <option value="SmartCare / DHIS2">SmartCare / DHIS2</option>
            <option value="HMIS System">HMIS System</option>
            <option value="Email Issues">Email Issues</option>
            <option value="Account & Password">Account & Password</option>
            <option value="Software / Application">Software / Application</option>
            <option value="Other">Other</option>
          </select>
          <button className="btn-filter" onClick={fetchTickets}>
            <i className="fas fa-filter"></i> Apply
          </button>
        </div>

        {loading ? (
          <div className="loading"><i className="fas fa-spinner fa-spin"></i> Loading tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-inbox"></i>
            <p>No tickets match your filters.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="tickets-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Submitted By</th>
                  <th>Assigned To</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map(t => (
                  <tr key={t.id} className={t.priority === "Critical" ? "row-critical" : ""}>
                    <td className="ticket-id">#{t.id}</td>
                    <td className="ticket-title">{t.title}</td>
                    <td>{t.category}</td>
                    <td><span className={`priority-badge priority-${t.priority.toLowerCase()}`}>{t.priority}</span></td>
                    <td><span className={`status-badge status-${t.status.toLowerCase().replace(" ", "-")}`}>{t.status}</span></td>
                    <td>{t.submitter_name}<br /><small>{t.submitter_dept}</small></td>
                    <td>{t.assignee_name || <span className="unassigned">Unassigned</span>}</td>
                    <td>{new Date(t.created_at).toLocaleDateString()}</td>
                    <td>
                      <button className="btn-view" onClick={() => navigate(`/tickets/${t.id}`)}>
                        <i className="fas fa-eye"></i> View
                      </button>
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
