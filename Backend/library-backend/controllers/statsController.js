const connection = require('../config/database');

const getStats = async (req, res) => {
  try {
    // Get total books
    const [booksResult] = await connection.promise().query('SELECT COUNT(*) as total FROM books');
    
    // Get total users
    const [usersResult] = await connection.promise().query('SELECT COUNT(*) as total FROM users WHERE role = "user"');
    
    // Get pending requests
    const [requestsResult] = await connection.promise().query('SELECT COUNT(*) as total FROM book_requests WHERE status = "pending"');
    
    // Get total fines
    const [finesResult] = await connection.promise().query('SELECT SUM(amount) as total FROM fines WHERE status = "pending"');

    res.json({
      totalBooks: booksResult[0].total,
      totalUsers: usersResult[0].total,
      pendingRequests: requestsResult[0].total,
      pendingFines: finesResult[0].total || 0
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getStats };