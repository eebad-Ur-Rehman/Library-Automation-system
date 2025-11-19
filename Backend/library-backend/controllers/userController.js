const connection = require('../config/database');

// Get all users (for admin)
const getUsers = async (req, res) => {
  try {
    console.log('👥 Fetching all users...');
    
    const [users] = await connection.promise().query(
      'SELECT id, name, email, phone, membership_id, role, status, created_at FROM users WHERE role = "user"'
    );
    
    console.log(`✅ Found ${users.length} users`);
    res.json(users);
  } catch (error) {
    console.error('❌ Error fetching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getUsers };