# HOSPITAL IT TICKETING SYSTEM — Setup Guide

## Prerequisites

Make sure the following are installed on the PC before you begin:

| Software     | Version     | Download Link                          |
|--------------|-------------|----------------------------------------|
| Python       | 3.10+       | https://www.python.org/downloads/      |
| Node.js      | 18+         | https://nodejs.org/                    |
| Git          | Any         | https://git-scm.com/downloads          |

> During Python installation, check **"Add Python to PATH"** before clicking Install.

---

## Project Structure

```
I.T_helpdesk_ticketing_system/
├── backend/          ← Flask API (Python)
│   └── app.py
├── frontend/         ← React App (Node.js)
│   ├── src/
│   └── package.json
├── Sample Project/   ← UI reference only
└── ProjectIdea.md
```

---

## Step 1 — Clone or Copy the Project

If using Git:
```bash
git clone <your-repo-url>
cd I.T_helpdesk_ticketing_system
```

If copying manually, paste the entire project folder onto the new PC.

---

## Step 2 — Backend Setup (Flask / Python)

### 2.1 Open a terminal and navigate to the backend folder
```bash
cd I.T_helpdesk_ticketing_system/backend
```

### 2.2 Create a virtual environment (recommended)
```bash
python -m venv venv
```

Activate it:
- **Windows:**
  ```bash
  venv\Scripts\activate
  ```
- **Mac / Linux:**
  ```bash
  source venv/bin/activate
  ```

### 2.3 Install Python dependencies
```bash
pip install flask flask-cors werkzeug PyJWT
```

### 2.4 Run the backend server
```bash
python app.py
```

You should see:
```
 * Running on http://127.0.0.1:5001
 * Debug mode: on
```

> The database file `database.db` is created automatically on first run. Do not delete it while the server is running.

---

## Step 3 — Frontend Setup (React / Node.js)

Open a **new terminal** (keep the backend terminal running).

### 3.1 Navigate to the frontend folder
```bash
cd I.T_helpdesk_ticketing_system/frontend
```

### 3.2 Install Node.js dependencies
```bash
npm install
```

### 3.3 Start the frontend
```bash
npm start
```

The app will open automatically at:
```
http://localhost:3000
```

---

## Step 4 — Using the System

### First Time Setup
1. Go to `http://localhost:3000`
2. Click **"IT Support / Admin? Create IT Account"**
3. Register the first admin account (select role: **Administrator**)
4. Log in with that account
5. Hospital staff can register at **"Hospital Staff? Create Staff Account"**

### User Roles
| Role         | What they can do                                              |
|--------------|---------------------------------------------------------------|
| Staff        | Create tickets, view their own tickets, add public notes      |
| Technician   | View all tickets, update status, assign tickets, add notes    |
| Admin        | Everything above + manage users, change roles, delete users   |

---

## Configuration

### Changing the Backend Port
In `backend/app.py`, find the last line and change the port:
```python
app.run(debug=True, port=5001)  # Change 5001 to any available port
```

If you change the port, also update it in every frontend file that contains:
```
http://127.0.0.1:5001
```
Files to update:
- `frontend/src/context/AuthContext.jsx`
- `frontend/src/pages/Dashboard.jsx`
- `frontend/src/pages/CreateTicket.jsx`
- `frontend/src/pages/MyTickets.jsx`
- `frontend/src/pages/AllTickets.jsx`
- `frontend/src/pages/TicketDetail.jsx`
- `frontend/src/pages/ManageUsers.jsx`

### Running on a Different Machine (LAN Access)
If you want other computers on the same network to access the system:

**1. Find the host machine's IP address:**
```bash
# Windows
ipconfig

# Mac / Linux
ifconfig
```
Look for the IPv4 address, e.g. `192.168.1.100`

**2. Update `backend/app.py` to listen on all interfaces:**
```python
app.run(debug=True, port=5001, host='0.0.0.0')
```

**3. Update the CORS origins in `backend/app.py`:**
```python
CORS(app, origins=[
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://192.168.1.100:3000'   # replace with your actual IP
])
```

**4. Update the API URL in all frontend pages** (replace `127.0.0.1` with the host machine IP):
```javascript
const API = "http://192.168.1.100:5001";
```

**5. Start the frontend with the host IP:**
```bash
set HOST=0.0.0.0 && npm start        # Windows
HOST=0.0.0.0 npm start               # Mac / Linux
```

Other devices on the network can then access the app at:
```
http://192.168.1.100:3000
```

### Changing the JWT Secret Key
In `backend/app.py`, change this line to a strong secret of your choice:
```python
JWT_SECRET = 'hospital-helpdesk-jwt-secret-2024'
```

---

## Resetting the Database

To start fresh with an empty database:

1. Stop the backend server
2. Delete `backend/database.db`
3. Restart the backend — the database is recreated automatically

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `ModuleNotFoundError: No module named 'flask'` | Run `pip install flask flask-cors werkzeug PyJWT` |
| `'react-scripts' is not recognized` | Run `npm install` inside the `frontend/` folder |
| `Port 5001 already in use` | Change the port in `app.py` and all frontend `API` constants |
| `Port 3000 already in use` | React will ask to use another port — press `Y` |
| `Not authenticated` error | Make sure the backend is running and the port matches the frontend `API` constant |
| CORS error in browser console | Make sure `localhost:3000` is listed in the CORS `origins` in `app.py` |
| Database locked error | Stop all running instances of the backend and restart |

---

## Running Both Servers — Quick Reference

Open two separate terminals:

**Terminal 1 — Backend:**
```bash
cd I.T_helpdesk_ticketing_system/backend
venv\Scripts\activate        # Windows
python app.py
```

**Terminal 2 — Frontend:**
```bash
cd I.T_helpdesk_ticketing_system/frontend
npm start
```

Then open `http://localhost:3000` in your browser.

---

## Tech Stack

| Layer     | Technology              |
|-----------|-------------------------|
| Frontend  | React 19, React Router, Axios |
| Backend   | Python 3, Flask 3       |
| Database  | SQLite (file-based)     |
| Auth      | JWT (PyJWT)             |
| Styling   | Custom CSS (Segoe UI)   |
| Icons     | Font Awesome 6          |
