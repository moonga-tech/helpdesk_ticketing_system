from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import jwt
import datetime

app = Flask(__name__)
JWT_SECRET = 'hospital-helpdesk-jwt-secret-2024'
CORS(app, origins=['http://localhost:3000', 'http://127.0.0.1:3000'])

DB = 'database.db'

def get_db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('staff','technician','admin')),
            department TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    c.execute('''
        CREATE TABLE IF NOT EXISTS tickets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            description TEXT NOT NULL,
            priority TEXT NOT NULL CHECK(priority IN ('Low','Medium','High','Critical')),
            status TEXT NOT NULL DEFAULT 'Open' CHECK(status IN ('Open','In Progress','Resolved','Closed')),
            department TEXT,
            submitted_by INTEGER NOT NULL,
            assigned_to INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (submitted_by) REFERENCES users(id),
            FOREIGN KEY (assigned_to) REFERENCES users(id)
        )
    ''')
    c.execute('''
        CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ticket_id INTEGER NOT NULL,
            author_id INTEGER NOT NULL,
            note TEXT NOT NULL,
            is_internal INTEGER NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (ticket_id) REFERENCES tickets(id),
            FOREIGN KEY (author_id) REFERENCES users(id)
        )
    ''')
    conn.commit()
    conn.close()

init_db()

def create_token(user_id):
    payload = {
        'user_id': user_id,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

def require_auth():
    auth_header = request.headers.get('Authorization', '')
    if not auth_header.startswith('Bearer '):
        return None, jsonify({'error': 'Not authenticated'}), 401
    token = auth_header.split(' ', 1)[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
    except jwt.ExpiredSignatureError:
        return None, jsonify({'error': 'Session expired, please login again'}), 401
    except jwt.InvalidTokenError:
        return None, jsonify({'error': 'Invalid token'}), 401
    conn = get_db()
    user = conn.execute('SELECT * FROM users WHERE id = ?', (payload['user_id'],)).fetchone()
    conn.close()
    if not user:
        return None, jsonify({'error': 'User not found'}), 404
    return user, None, None

# ─── AUTH ────────────────────────────────────────────────────────────────────

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    full_name = data.get('full_name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    role = data.get('role', 'staff')
    department = data.get('department', '').strip()

    if not full_name or not email or not password:
        return jsonify({'error': 'Full name, email and password are required'}), 400
    if role not in ('staff', 'technician', 'admin'):
        return jsonify({'error': 'Invalid role'}), 400
    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400

    conn = get_db()
    try:
        conn.execute(
            'INSERT INTO users (full_name, email, password_hash, role, department) VALUES (?,?,?,?,?)',
            (full_name, email, generate_password_hash(password), role, department)
        )
        conn.commit()
        return jsonify({'message': 'Account created successfully'}), 201
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Email already registered'}), 409
    finally:
        conn.close()

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400
    conn = get_db()
    user = conn.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
    conn.close()
    if not user or not check_password_hash(user['password_hash'], password):
        return jsonify({'error': 'Invalid email or password'}), 401
    token = create_token(user['id'])
    return jsonify({'message': 'Login successful', 'token': token, 'user': {
        'id': user['id'], 'full_name': user['full_name'],
        'email': user['email'], 'role': user['role'], 'department': user['department']
    }}), 200

@app.route('/api/auth/logout', methods=['POST'])
def logout():
    return jsonify({'message': 'Logged out successfully'}), 200

@app.route('/api/auth/me', methods=['GET'])
def me():
    user, err, code = require_auth()
    if err: return err, code
    return jsonify({
        'id': user['id'], 'full_name': user['full_name'],
        'email': user['email'], 'role': user['role'], 'department': user['department']
    }), 200

# ─── TICKETS ─────────────────────────────────────────────────────────────────

@app.route('/api/tickets', methods=['POST'])
def create_ticket():
    user, err, code = require_auth()
    if err: return err, code
    data = request.json
    title = data.get('title', '').strip()
    category = data.get('category', '').strip()
    description = data.get('description', '').strip()
    priority = data.get('priority', 'Medium')
    if not title or not category or not description:
        return jsonify({'error': 'Title, category and description are required'}), 400
    if priority not in ('Low', 'Medium', 'High', 'Critical'):
        return jsonify({'error': 'Invalid priority'}), 400
    conn = get_db()
    cursor = conn.execute(
        'INSERT INTO tickets (title,category,description,priority,department,submitted_by) VALUES (?,?,?,?,?,?)',
        (title, category, description, priority, user['department'], user['id'])
    )
    conn.commit()
    ticket_id = cursor.lastrowid
    conn.close()
    return jsonify({'message': 'Ticket created successfully', 'ticket_id': ticket_id}), 201

@app.route('/api/tickets', methods=['GET'])
def get_tickets():
    user, err, code = require_auth()
    if err: return err, code

    status_filter = request.args.get('status', '')
    priority_filter = request.args.get('priority', '')
    category_filter = request.args.get('category', '')
    search = request.args.get('search', '')

    conn = get_db()
    query = '''
        SELECT t.*, u1.full_name AS submitter_name, u1.department AS submitter_dept,
               u2.full_name AS assignee_name
        FROM tickets t
        JOIN users u1 ON t.submitted_by = u1.id
        LEFT JOIN users u2 ON t.assigned_to = u2.id
    '''
    params = []
    conditions = []

    if user['role'] == 'staff':
        conditions.append('t.submitted_by = ?')
        params.append(user['id'])

    if status_filter:
        conditions.append('t.status = ?')
        params.append(status_filter)
    if priority_filter:
        conditions.append('t.priority = ?')
        params.append(priority_filter)
    if category_filter:
        conditions.append('t.category = ?')
        params.append(category_filter)
    if search:
        conditions.append('(t.title LIKE ? OR t.description LIKE ?)')
        params.extend([f'%{search}%', f'%{search}%'])

    if conditions:
        query += ' WHERE ' + ' AND '.join(conditions)
    query += ' ORDER BY t.created_at DESC'

    tickets = conn.execute(query, params).fetchall()
    conn.close()
    return jsonify([dict(t) for t in tickets]), 200

@app.route('/api/tickets/<int:ticket_id>', methods=['GET'])
def get_ticket(ticket_id):
    user, err, code = require_auth()
    if err: return err, code
    conn = get_db()
    ticket = conn.execute('''
        SELECT t.*, u1.full_name AS submitter_name, u1.department AS submitter_dept,
               u2.full_name AS assignee_name
        FROM tickets t
        JOIN users u1 ON t.submitted_by = u1.id
        LEFT JOIN users u2 ON t.assigned_to = u2.id
        WHERE t.id = ?
    ''', (ticket_id,)).fetchone()

    if not ticket:
        conn.close()
        return jsonify({'error': 'Ticket not found'}), 404

    if user['role'] == 'staff' and ticket['submitted_by'] != user['id']:
        conn.close()
        return jsonify({'error': 'Access denied'}), 403

    # fetch notes — staff only see public notes
    if user['role'] == 'staff':
        notes = conn.execute('''
            SELECT n.*, u.full_name AS author_name FROM notes n
            JOIN users u ON n.author_id = u.id
            WHERE n.ticket_id = ? AND n.is_internal = 0
            ORDER BY n.created_at ASC
        ''', (ticket_id,)).fetchall()
    else:
        notes = conn.execute('''
            SELECT n.*, u.full_name AS author_name FROM notes n
            JOIN users u ON n.author_id = u.id
            WHERE n.ticket_id = ?
            ORDER BY n.created_at ASC
        ''', (ticket_id,)).fetchall()

    conn.close()
    return jsonify({'ticket': dict(ticket), 'notes': [dict(n) for n in notes]}), 200

@app.route('/api/tickets/<int:ticket_id>/status', methods=['PATCH'])
def update_status(ticket_id):
    user, err, code = require_auth()
    if err: return err, code
    if user['role'] == 'staff':
        return jsonify({'error': 'Not authorized'}), 403
    data = request.json
    status = data.get('status', '')
    if status not in ('Open', 'In Progress', 'Resolved', 'Closed'):
        return jsonify({'error': 'Invalid status'}), 400
    conn = get_db()
    conn.execute(
        "UPDATE tickets SET status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?",
        (status, ticket_id)
    )
    conn.commit()
    conn.close()
    return jsonify({'message': 'Status updated'}), 200

@app.route('/api/tickets/<int:ticket_id>/assign', methods=['PATCH'])
def assign_ticket(ticket_id):
    user, err, code = require_auth()
    if err: return err, code
    if user['role'] not in ('technician', 'admin'):
        return jsonify({'error': 'Not authorized'}), 403
    data = request.json
    assigned_to = data.get('assigned_to')
    conn = get_db()
    conn.execute(
        "UPDATE tickets SET assigned_to=?, status='In Progress', updated_at=CURRENT_TIMESTAMP WHERE id=?",
        (assigned_to, ticket_id)
    )
    conn.commit()
    conn.close()
    return jsonify({'message': 'Ticket assigned'}), 200

@app.route('/api/tickets/<int:ticket_id>/notes', methods=['POST'])
def add_note(ticket_id):
    user, err, code = require_auth()
    if err: return err, code
    data = request.json
    note_text = data.get('note', '').strip()
    is_internal = data.get('is_internal', False)
    if not note_text:
        return jsonify({'error': 'Note cannot be empty'}), 400
    if user['role'] == 'staff':
        is_internal = False
    conn = get_db()
    conn.execute(
        'INSERT INTO notes (ticket_id, author_id, note, is_internal) VALUES (?,?,?,?)',
        (ticket_id, user['id'], note_text, 1 if is_internal else 0)
    )
    conn.execute("UPDATE tickets SET updated_at=CURRENT_TIMESTAMP WHERE id=?", (ticket_id,))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Note added'}), 201

# ─── STATS ───────────────────────────────────────────────────────────────────

@app.route('/api/stats', methods=['GET'])
def get_stats():
    user, err, code = require_auth()
    if err: return err, code
    conn = get_db()
    base = 'FROM tickets' + (' WHERE submitted_by=?' if user['role'] == 'staff' else '')
    p = (user['id'],) if user['role'] == 'staff' else ()

    def count(where):
        q = f"SELECT COUNT(*) {base}"
        q += (' AND ' if user['role'] == 'staff' else ' WHERE ') + where
        return conn.execute(q, p).fetchone()[0]

    total   = conn.execute(f"SELECT COUNT(*) {base}", p).fetchone()[0]
    open_   = count("status='Open'")
    prog    = count("status='In Progress'")
    resolved= count("status='Resolved'")
    closed  = count("status='Closed'")
    critical= count("priority='Critical' AND status NOT IN ('Resolved','Closed')")
    conn.close()
    return jsonify({
        'total': total, 'open': open_, 'in_progress': prog,
        'resolved': resolved, 'closed': closed, 'critical': critical
    }), 200

# ─── USERS (admin) ───────────────────────────────────────────────────────────

@app.route('/api/users', methods=['GET'])
def get_users():
    user, err, code = require_auth()
    if err: return err, code
    conn = get_db()
    if user['role'] == 'admin':
        users = conn.execute('SELECT id,full_name,email,role,department,created_at FROM users ORDER BY created_at DESC').fetchall()
    else:
        # technicians can see other technicians/admins for assignment
        users = conn.execute(
            "SELECT id,full_name,email,role,department FROM users WHERE role IN ('technician','admin')"
        ).fetchall()
    conn.close()
    return jsonify([dict(u) for u in users]), 200

@app.route('/api/users/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    user, err, code = require_auth()
    if err: return err, code
    if user['role'] != 'admin':
        return jsonify({'error': 'Not authorized'}), 403
    if user['id'] == user_id:
        return jsonify({'error': 'Cannot delete your own account'}), 400
    conn = get_db()
    conn.execute('DELETE FROM users WHERE id=?', (user_id,))
    conn.commit()
    conn.close()
    return jsonify({'message': 'User deleted'}), 200

@app.route('/api/users/<int:user_id>/role', methods=['PATCH'])
def update_role(user_id):
    user, err, code = require_auth()
    if err: return err, code
    if user['role'] != 'admin':
        return jsonify({'error': 'Not authorized'}), 403
    data = request.json
    new_role = data.get('role', '')
    if new_role not in ('staff', 'technician', 'admin'):
        return jsonify({'error': 'Invalid role'}), 400
    conn = get_db()
    conn.execute('UPDATE users SET role=? WHERE id=?', (new_role, user_id))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Role updated'}), 200

if __name__ == '__main__':
    app.run(debug=True, port=5001)
