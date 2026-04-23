import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";

const API = "http://127.0.0.1:5001";

export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [ticket, setTicket] = useState(null);
  const [notes, setNotes] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [assignTo, setAssignTo] = useState("");
  const [successMsg, setSuccessMsg] = useState(location.state?.success || "");
  const [error, setError] = useState("");

  const fetchTicket = () => {
    axios.get(`${API}/api/tickets/${id}`)
      .then(res => {
        setTicket(res.data.ticket);
        setNotes(res.data.notes);
        setNewStatus(res.data.ticket.status);
        setAssignTo(res.data.ticket.assigned_to || "");
      })
      .catch(() => navigate("/dashboard"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTicket();
    if (user.role !== "staff") {
      axios.get(`${API}/api/users`)
        .then(res => setTechnicians(res.data.filter(u => u.role === "technician" || u.role === "admin")))
        .catch(() => {});
    }
  }, [id]);

  const handleStatusUpdate = async () => {
    setError(""); setSuccessMsg("");
    try {
      await axios.patch(`${API}/api/tickets/${id}/status`, { status: newStatus });
      setSuccessMsg("Status updated successfully.");
      fetchTicket();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update status.");
    }
  };

  const handleAssign = async () => {
    setError(""); setSuccessMsg("");
    try {
      await axios.patch(`${API}/api/tickets/${id}/assign`, { assigned_to: assignTo || null });
      setSuccessMsg("Ticket assigned successfully.");
      fetchTicket();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to assign ticket.");
    }
  };

  const handleAddNote = async e => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setError(""); setSuccessMsg("");
    try {
      await axios.post(`${API}/api/tickets/${id}/notes`, { note: noteText, is_internal: isInternal });
      setNoteText("");
      setIsInternal(false);
      setSuccessMsg("Note added.");
      fetchTicket();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add note.");
    }
  };

  if (loading) return <Layout><div className="loading"><i className="fas fa-spinner fa-spin"></i> Loading ticket...</div></Layout>;
  if (!ticket) return null;

  const statusFlow = ["Open", "In Progress", "Resolved", "Closed"];

  return (
    <Layout>
      <div className="page-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <i className="fas fa-arrow-left"></i> Back
        </button>
      </div>

      {successMsg && <div className="alert alert-success"><i className="fas fa-check-circle"></i> {successMsg}</div>}
      {error && <div className="alert alert-error"><i className="fas fa-exclamation-circle"></i> {error}</div>}

      {/* Ticket Header */}
      <div className="ticket-detail-header">
        <div className="ticket-detail-title">
          <span className="ticket-id-badge">#{ticket.id}</span>
          <h2>{ticket.title}</h2>
        </div>
        <div className="ticket-badges">
          <span className={`priority-badge priority-${ticket.priority.toLowerCase()}`}>{ticket.priority}</span>
          <span className={`status-badge status-${ticket.status.toLowerCase().replace(" ", "-")}`}>{ticket.status}</span>
        </div>
      </div>

      {/* Ticket Info Grid */}
      <div className="ticket-info-grid">
        <div className="ticket-info-card">
          <h3><i className="fas fa-tag"></i> Category</h3>
          <p>{ticket.category}</p>
        </div>
        <div className="ticket-info-card">
          <h3><i className="fas fa-building"></i> Department</h3>
          <p>{ticket.submitter_dept || "—"}</p>
        </div>
        <div className="ticket-info-card">
          <h3><i className="fas fa-user"></i> Submitted By</h3>
          <p>{ticket.submitter_name}</p>
        </div>
        <div className="ticket-info-card">
          <h3><i className="fas fa-user-cog"></i> Assigned To</h3>
          <p>{ticket.assignee_name || <span className="unassigned">Unassigned</span>}</p>
        </div>
        <div className="ticket-info-card">
          <h3><i className="fas fa-calendar-plus"></i> Created</h3>
          <p>{new Date(ticket.created_at).toLocaleString()}</p>
        </div>
        <div className="ticket-info-card">
          <h3><i className="fas fa-calendar-check"></i> Last Updated</h3>
          <p>{new Date(ticket.updated_at).toLocaleString()}</p>
        </div>
      </div>

      {/* Description */}
      <div className="ticket-description-card">
        <h3><i className="fas fa-align-left"></i> Description</h3>
        <p>{ticket.description}</p>
      </div>

      {/* IT Staff Controls */}
      {user.role !== "staff" && (
        <div className="it-controls">
          <div className="control-card">
            <h3><i className="fas fa-exchange-alt"></i> Update Status</h3>
            <div className="status-options">
              {statusFlow.map(s => (
                <label key={s} className={`status-option ${newStatus === s ? "selected" : ""}`}>
                  <input type="radio" name="status" value={s} checked={newStatus === s} onChange={() => setNewStatus(s)} />
                  {s}
                </label>
              ))}
            </div>
            <button className="btn-action" onClick={handleStatusUpdate}>
              <i className="fas fa-save"></i> Save Status
            </button>
          </div>

          <div className="control-card">
            <h3><i className="fas fa-user-plus"></i> Assign Technician</h3>
            <select value={assignTo} onChange={e => setAssignTo(e.target.value)} className="assign-select">
              <option value="">-- Unassigned --</option>
              {technicians.map(t => (
                <option key={t.id} value={t.id}>{t.full_name} ({t.role})</option>
              ))}
            </select>
            <button className="btn-action" onClick={handleAssign}>
              <i className="fas fa-check"></i> Assign
            </button>
          </div>
        </div>
      )}

      {/* Notes */}
      <div className="notes-section">
        <h3><i className="fas fa-comments"></i> Notes & Updates</h3>

        {notes.length === 0 ? (
          <p className="no-notes">No notes yet.</p>
        ) : (
          <div className="notes-list">
            {notes.map(n => (
              <div key={n.id} className={`note-card ${n.is_internal ? "note-internal" : "note-public"}`}>
                <div className="note-header">
                  <span className="note-author"><i className="fas fa-user-circle"></i> {n.author_name}</span>
                  {n.is_internal ? <span className="note-tag internal"><i className="fas fa-lock"></i> Internal</span> : <span className="note-tag public"><i className="fas fa-globe"></i> Public</span>}
                  <span className="note-date">{new Date(n.created_at).toLocaleString()}</span>
                </div>
                <p className="note-body">{n.note}</p>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleAddNote} className="add-note-form">
          <h4><i className="fas fa-plus"></i> Add Note</h4>
          <textarea
            value={noteText} onChange={e => setNoteText(e.target.value)}
            rows={4} placeholder="Write a note or update..." required
          />
          {user.role !== "staff" && (
            <label className="internal-toggle">
              <input type="checkbox" checked={isInternal} onChange={e => setIsInternal(e.target.checked)} />
              <i className="fas fa-lock"></i> Mark as internal (not visible to staff)
            </label>
          )}
          <button type="submit" className="btn-action">
            <i className="fas fa-paper-plane"></i> Add Note
          </button>
        </form>
      </div>
    </Layout>
  );
}
