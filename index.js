// index.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();

// Enable CORS
app.use(cors({ optionsSuccessStatus: 200 }));

// Serve static files
app.use(express.static('public'));

// Parse JSON bodies
app.use(bodyParser.json());

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/nightlife', { useNewUrlParser: true, useUnifiedTopology: true });

// Define User Schema
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  bars: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Bar' }]
});

const User = mongoose.model('User', UserSchema);

// Define Bar Schema
const BarSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
});

const Bar = mongoose.model('Bar', BarSchema);

// Middleware to authenticate user
const authenticate = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).send('Access denied. No token provided.');

  try {
    const decoded = jwt.verify(token, 'your_jwt_secret');
    req.user = decoded;
    next();
  } catch (ex) {
    res.status(400).send('Invalid token.');
  }
};

// Register a new user
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ username, password: hashedPassword });
  try {
    await user.save();
    res.send('User registered');
  } catch (err) {
    res.status(400).send(err.message);
  }
});

// Login user
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(400).send('Invalid username or password.');

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) return res.status(400).send('Invalid username or password.');

  const token = jwt.sign({ _id: user._id }, 'your_jwt_secret');
  res.header('auth-token', token).send(token);
});

// Get all bars
app.get('/api/bars', async (req, res) => {
  const bars = await Bar.find().populate('users');
  res.send(bars);
});

// Add user to a bar
app.post('/api/bars/:id', authenticate, async (req, res) => {
  const bar = await Bar.findById(req.params.id);
  if (!bar) return res.status(404).send('Bar not found.');

  bar.users.push(req.user._id);
  await bar.save();
  res.send(bar);
});

// Remove user from a bar
app.delete('/api/bars/:id', authenticate, async (req, res) => {
  const bar = await Bar.findById(req.params.id);
  if (!bar) return res.status(404).send('Bar not found.');

  bar.users.pull(req.user._id);
  await bar.save();
  res.send(bar);
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});