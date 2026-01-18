const db = require('../config/database');
const pterodactylService = require('../services/pterodactyl.service');

const getUserServers = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.*, p.name as plan_name, p.server_type 
       FROM servers s 
       JOIN plans p ON s.plan_id = p.id 
       WHERE s.user_id = $1 
       ORDER BY s.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getServer = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'SELECT * FROM servers WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Server not found' });
    }

    const server = result.rows[0];
    const pteroStatus = await pterodactylService.getServerStatus(server.pterodactyl_id);

    res.json({ ...server, ...pteroStatus });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const createServer = async (req, res) => {
  try {
    const { subscriptionId, serverName } = req.body;

    const subResult = await db.query(
      `SELECT s.*, p.* 
       FROM subscriptions s 
       JOIN plans p ON s.plan_id = p.id 
       WHERE s.id = $1 AND s.user_id = $2 AND s.status = 'active'`,
      [subscriptionId, req.user.id]
    );

    if (subResult.rows.length === 0) {
      return res.status(404).json({ error: 'Active subscription not found' });
    }

    const subscription = subResult.rows[0];

    const existingServer = await db.query(
      'SELECT * FROM servers WHERE subscription_id = $1',
      [subscriptionId]
    );

    if (existingServer.rows.length > 0) {
      return res.status(400).json({ error: 'Server already exists for this subscription' });
    }

    const pteroServer = await pterodactylService.createServer({
      name: serverName,
      userId: req.user.id,
      email: req.user.email,
      memory: subscription.memory_mb,
      disk: subscription.disk_gb * 1024,
      cpu: subscription.cpu_cores * 100,
      serverType: subscription.server_type,
      eggId: subscription.egg_id
    });

    const result = await db.query(
      `INSERT INTO servers (user_id, subscription_id, plan_id, pterodactyl_id, name, status) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.user.id, subscriptionId, subscription.plan_id, pteroServer.id, serverName, 'installing']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const powerAction = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    const result = await db.query(
      'SELECT * FROM servers WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Server not found' });
    }

    const server = result.rows[0];
    await pterodactylService.sendPowerAction(server.pterodactyl_id, action);

    res.json({ message: `Power action ${action} sent` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteServer = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'SELECT * FROM servers WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Server not found' });
    }

    const server = result.rows[0];
    await pterodactylService.deleteServer(server.pterodactyl_id);

    await db.query('DELETE FROM servers WHERE id = $1', [id]);

    res.json({ message: 'Server deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getUserServers, getServer, createServer, powerAction, deleteServer };
