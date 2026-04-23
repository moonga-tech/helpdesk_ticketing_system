import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";

const API = "http://127.0.0.1:5001";

export default function MyTickets() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchTickets = () => {
    const params = {};
    if (statusFilter) params.status = statusFilter;
    if (search) params.search = search;
    axios.get(`${API}/api/tickets`, { params })
      .then(res => setTickets(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTickets(); }, [statusFilter]);

  const handleSearch = e => {
    e.preventDefault();
    fetchTickets();
  };

  return (
    <Layout>
      <div className="section-card">
        <div className="section-header">
          <h2><i className="fas fa-ticket-alt"></i> My Tickets</h2>
          <button className="action-btn primary" onClick={() => navigate("/tickets/create")}>
            <i className="fas fa-plus"></i> New Ticket
          </button>
        </div>

        <div className="filter-bar">
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search tickets..." className="search-input"
            />
            <button type="submit" className="btn-search"><i className="fas fa-search"></i></button>
          </form>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="filter-select">
            <option value="">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        {loading ? (
          <div className="loading"><i className="fas fa-spinner fa-spin"></i> Loading tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-inbox"></i>
            <p>No tickets found.</p>
            <button className="action-btn primary" onClick={() => navigate("/tickets/create")}>Create your first ticket</button>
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
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map(t => (
                  <tr key={t.id}>
                    <td className="ticket-id">#{t.id}</td>
                    <td className="ticket-title">{t.title}</td>
                    <td>{t.category}</td>
                    <td><span className={`priority-badge priority-${t.priority.toLowerCase()}`}>{t.priority}</span></td>
                    <td><span className={`status-badge status-${t.status.toLowerCase().replace(" ", "-")}`}>{t.status}</span></td>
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
