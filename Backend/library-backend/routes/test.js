const express = require('express');
const router = express.Router();
const connection = require('../config/database');
const bcrypt = require('bcryptjs');

// Test database connection
router.get('/db-check', async (req, res) => {
  try {
    const [result] = await connection.promise().query('SELECT 1 + 1 AS solution');
    res.json({ 
      success: true,
      message: '✅ Database connected successfully',
      solution: result[0].solution 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: '❌ Database connection failed',
      error: error.message 
    });
  }
});

// Check users table and data
router.get('/users-check', async (req, res) => {
  try {
    const [users] = await connection.promise().query('SELECT * FROM users');
    
    res.json({
      success: true,
      totalUsers: users.length,
      users: users.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        password_length: u.password ? u.password.length : 0,
        password_preview: u.password ? u.password.substring(0, 20) + '...' : 'No password'
      }))
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// Password test route - POST method
router.post('/password-check', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('Password check request:', { email, password });

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and password are required' 
      });
    }

    const [users] = await connection.promise().query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.json({ 
        success: false, 
        message: '❌ User not found with this email',
        userExists: false 
      });
    }

    const user = users[0];
    console.log('User found:', user.email);
    console.log('Stored password hash:', user.password);

    // Password check
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Password match result:', isMatch);

    res.json({
      success: true,
      userExists: true,
      passwordMatch: isMatch,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      },
      debug: {
        storedPasswordLength: user.password.length,
        storedPasswordPreview: user.password.substring(0, 30) + '...',
        inputPassword: password
      }
    });
  } catch (error) {
    console.error('Password check error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Create new admin with proper hash
router.post('/create-admin', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    
    // Check if user already exists
    const [existingUsers] = await connection.promise().query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists with this email' 
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate membership ID
    const membershipId = 'ADMIN' + Date.now();

    // Create user
    const [result] = await connection.promise().query(
      'INSERT INTO users (name, email, password, phone, membership_id, role) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hashedPassword, phone, membershipId, 'admin']
    );

    res.json({
      success: true,
      message: '✅ Admin user created successfully',
      user: {
        id: result.insertId,
        name,
        email,
        membership_id: membershipId,
        role: 'admin'
      },
      debug: {
        generatedHash: hashedPassword.substring(0, 30) + '...'
      }
    });
  } catch (error) {
    console.error('Create admin error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;