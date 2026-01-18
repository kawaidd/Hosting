const db = require('../config/database');

const getAllUsers = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, email, first_name, last_name, role, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getAllSubscriptions = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.*, u.email, u.first_name, u.last_name, p.name as plan_name 
       FROM subscriptions s 
       JOIN users u ON s.user_id = u.id 
       JOIN plans p ON s.plan_id = p.id 
       ORDER BY s.created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getAllServers = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.*, u.email, u.first_name, u.last_name, p.name as plan_name 
       FROM servers s 
       JOIN users u ON s.user_id = u.id 
       JOIN plans p ON s.plan_id = p.id 
       ORDER BY s.created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getAllTickets = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT t.*, u.email, u.first_name, u.last_name, 
       COUNT(tr.id) as reply_count 
       FROM tickets t 
       JOIN users u ON t.user_id = u.id 
       LEFT JOIN ticket_replies tr ON t.id = tr.ticket_id 
       GROUP BY t.id, u.id 
       ORDER BY t.updated_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const replyToTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    const result = await db.query(
      `INSERT INTO ticket_replies (ticket_id, user_id, message) 
       VALUES ($1, $2, $3) RETURNING *`,
      [id, req.user.id, message]
    );

    await db.query(
      'UPDATE tickets SET status = $1, updated_at = NOW() WHERE id = $2',
      ['answered', id]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const result = await db.query(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, email, first_name, last_name, role',
      [role, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query('DELETE FROM users WHERE id = $1', [id]);

    res.json({ message: 'User deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getAllUsers,
  getAllSubscriptions,
  getAllServers,
  getAllTickets,
  replyToTicket,
  updateUserRole,
  deleteUser
};
