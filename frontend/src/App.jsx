import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Login from "./pages/Login";
import RegisterStaff from "./pages/RegisterStaff";
import RegisterIT from "./pages/RegisterIT";
import Dashboard from "./pages/Dashboard";
import CreateTicket from "./pages/CreateTicket";
import MyTickets from "./pages/MyTickets";
import AllTickets from "./pages/AllTickets";
import TicketDetail from "./pages/TicketDetail";
import ManageUsers from "./pages/ManageUsers";
import "./index.css";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register/staff" element={<RegisterStaff />} />
          <Route path="/register/it" element={<RegisterIT />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/my-tickets" element={<PrivateRoute><MyTickets /></PrivateRoute>} />
          <Route path="/tickets/create" element={<PrivateRoute roles={["staff"]}><CreateTicket /></PrivateRoute>} />
          <Route path="/tickets/:id" element={<PrivateRoute><TicketDetail /></PrivateRoute>} />
          <Route path="/all-tickets" element={<PrivateRoute roles={["technician", "admin"]}><AllTickets /></PrivateRoute>} />
          <Route path="/manage-users" element={<PrivateRoute roles={["admin"]}><ManageUsers /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
