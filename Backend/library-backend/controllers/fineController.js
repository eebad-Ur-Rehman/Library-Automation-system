const connection = require('../config/database');

// Add fine to user (Admin only)
const addFineToUser = async (req, res) => {
  const { user_id, amount, reason } = req.body;

  try {
    const [result] = await connection.promise().query(
      `INSERT INTO fines (user_id, amount, reason, created_by) 
       VALUES (?, ?, ?, ?)`,
      [user_id, amount, reason, req.user.id]
    );

    res.status(201).json({
      message: 'Fine added successfully',
      fineId: result.insertId
    });
  } catch (error) {
    console.error('Error adding fine:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all fines for admin
const getFines = async (req, res) => {
  try {
    const [fines] = await connection.promise().query(`
      SELECT f.*, u.name as user_name, u.email as user_email 
      FROM fines f 
      JOIN users u ON f.user_id = u.id 
      ORDER BY f.created_at DESC
    `);
    res.json(fines);
  } catch (error) {
    console.error('Error fetching fines:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get my fines for user
const getMyFines = async (req, res) => {
  try {
    const [fines] = await connection.promise().query(
      `SELECT * FROM fines 
       WHERE user_id = ? 
       ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(fines);
  } catch (error) {
    console.error('Error fetching my fines:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Pay fine
const payFine = async (req, res) => {
  const { id } = req.params;

  try {
    await connection.promise().query(
      `UPDATE fines 
       SET status = 'paid', paid_at = CURRENT_TIMESTAMP 
       WHERE id = ? AND user_id = ?`,
      [id, req.user.id]
    );

    res.json({ message: 'Fine paid successfully' });
  } catch (error) {
    console.error('Error paying fine:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { addFineToUser, getFines, getMyFines, payFine };