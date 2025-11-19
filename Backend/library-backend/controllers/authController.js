const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connection = require('../config/database');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'library_secret_2024', {
    expiresIn: '30d',
  });
};

// User Login - SIMPLE VERSION
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  console.log('🔑 Login attempt:', email);

  try {
    // Check if user exists
    const [users] = await connection.promise().query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      console.log('❌ User not found');
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const user = users[0];
    console.log('✅ User found:', user.email);

    // SIMPLE PASSWORD CHECK - Plain text bhi accept karo
    let isMatch = false;

    // 1. Try bcrypt (for hashed passwords)
    if (user.password.length === 60 && user.password.startsWith('$2a$')) {
      isMatch = await bcrypt.compare(password, user.password);
      console.log('🔐 Bcrypt check:', isMatch);
    }
    
    // 2. Try direct comparison (for plain text passwords)
    if (!isMatch) {
      isMatch = (user.password === password);
      console.log('📝 Direct check:', isMatch);
    }

    if (!isMatch) {
      console.log('❌ Password mismatch');
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Check if user is active
    if (user.status !== 'active') {
      return res.status(400).json({ message: 'Account is deactivated' });
    }

    console.log('🎉 Login successful');

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        membership_id: user.membership_id,
        role: user.role,
        phone: user.phone
      },
      token: generateToken(user.id)
    });

  } catch (error) {
    console.error('💥 Login error:', error);
    res.status(500).json({ 
      message: 'Server error',
      error: error.message 
    });
  }
};

// User Registration
const registerUser = async (req, res) => {
  const { name, email, password, phone } = req.body;

  try {
    // Check if user exists
    const [existingUsers] = await connection.promise().query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate membership ID
    const membershipId = 'MEM' + Date.now();

    // Create user
    const [result] = await connection.promise().query(
      'INSERT INTO users (name, email, password, phone, membership_id) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, phone, membershipId]
    );

    const [newUser] = await connection.promise().query(
      'SELECT id, name, email, membership_id, role FROM users WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: newUser[0],
      token: generateToken(newUser[0].id)
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get current user
const getMe = async (req, res) => {
  try {
    const [users] = await connection.promise().query(
      'SELECT id, name, email, membership_id, role, phone FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(users[0]);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { registerUser, loginUser, getMe };