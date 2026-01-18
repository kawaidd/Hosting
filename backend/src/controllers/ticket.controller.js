const db = require('../config/database');

const getUserTickets = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT t.*, COUNT(tr.id) as reply_count 
       FROM tickets t 
       LEFT JOIN ticket_replies tr ON t.id = tr.ticket_id 
       WHERE t.user_id = $1 
       GROUP BY t.id 
       ORDER BY t.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getTicket = async (req, res) => {
  try {
    const { id } = req.params;

    const ticketResult = await db.query(
      'SELECT * FROM tickets WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (ticketResult.rows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const repliesResult = await db.query(
      `SELECT tr.*, u.first_name, u.last_name, u.role 
       FROM ticket_replies tr 
       JOIN users u ON tr.user_id = u.id 
       WHERE tr.ticket_id = $1 
       ORDER BY tr.created_at ASC`,
      [id]
    );

    res.json({
      ticket: ticketResult.rows[0],
      replies: repliesResult.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const createTicket = async (req, res) => {
  try {
    const { subject, message, priority } = req.body;

    const result = await db.query(
      `INSERT INTO tickets (user_id, subject, message, priority, status) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, subject, message, priority || 'normal', 'open']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const addReply = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    const ticketResult = await db.query(
      'SELECT * FROM tickets WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (ticketResult.rows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const result = await db.query(
      `INSERT INTO ticket_replies (ticket_id, user_id, message) 
       VALUES ($1, $2, $3) RETURNING *`,
      [id, req.user.id, message]
    );

    await db.query(
      'UPDATE tickets SET status = $1, updated_at = NOW() WHERE id = $2',
      ['open', id]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const closeTicket = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'UPDATE tickets SET status = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3 RETURNING *',
      ['closed', id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getUserTickets, getTicket, createTicket, addReply, closeTicket };
