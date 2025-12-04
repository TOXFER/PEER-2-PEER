const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;

// Path to a simple JSON file that will act as our data store
const DATA_FILE = path.join(__dirname, 'users.json');

// Middlewares
app.use(cors());
app.use(express.json());

// Helper to read users from file
function readUsers() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading users.json:', err);
    return [];
  }
}

// Helper to write users to file
function writeUsers(users) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2), 'utf8');
}

// Simple health route
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'User data server is running' });
});

// Get all users
app.get('/api/users', (req, res) => {
  const users = readUsers();
  res.json(users);
});

// Create a new user
app.post('/api/users', (req, res) => {
  const { name, email, phone } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required' });
  }

  const users = readUsers();

  const newUser = {
    id: Date.now().toString(),
    name,
    email,
    phone: phone || null,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  writeUsers(users);

  res.status(201).json(newUser);
});

// Get a single user by id
app.get('/api/users/:id', (req, res) => {
  const users = readUsers();
  const user = users.find((u) => u.id === req.params.id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user);
});

// Start the server
app.listen(PORT, () => {
  console.log(`User data server listening on http://localhost:${PORT}`);
});


