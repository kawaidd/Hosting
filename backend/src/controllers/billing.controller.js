const db = require('../config/database');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const getPlans = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM plans WHERE active = true ORDER BY price ASC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getUserSubscriptions = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.*, p.name as plan_name, p.price, p.server_type 
       FROM subscriptions s 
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

const createSubscription = async (req, res) => {
  try {
    const { planId, paymentMethodId } = req.body;

    const planResult = await db.query('SELECT * FROM plans WHERE id = $1', [planId]);
    if (planResult.rows.length === 0) {
      return res.status(404).json({ error: 'Plan not found' });
    }
    const plan = planResult.rows[0];

    const userResult = await db.query('SELECT stripe_customer_id FROM users WHERE id = $1', [req.user.id]);
    let customerId = userResult.rows[0].stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: req.user.email,
        payment_method: paymentMethodId,
        invoice_settings: { default_payment_method: paymentMethodId }
      });
      customerId = customer.id;
      await db.query('UPDATE users SET stripe_customer_id = $1 WHERE id = $2', [customerId, req.user.id]);
    } else {
      await stripe.paymentMethods.attach(paymentMethodId, { customer: customerId });
      await stripe.customers.update(customerId, {
        invoice_settings: { default_payment_method: paymentMethodId }
      });
    }

    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: plan.stripe_price_id }],
      expand: ['latest_invoice.payment_intent']
    });

    const nextBillingDate = new Date(subscription.current_period_end * 1000);

    const result = await db.query(
      `INSERT INTO subscriptions (user_id, plan_id, stripe_subscription_id, status, next_billing_date) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, planId, subscription.id, subscription.status, nextBillingDate]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const cancelSubscription = async (req, res) => {
  try {
    const { id } = req.params;

    const subResult = await db.query(
      'SELECT * FROM subscriptions WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (subResult.rows.length === 0) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    const sub = subResult.rows[0];
    await stripe.subscriptions.cancel(sub.stripe_subscription_id);

    await db.query(
      'UPDATE subscriptions SET status = $1, cancelled_at = NOW() WHERE id = $2',
      ['cancelled', id]
    );

    res.json({ message: 'Subscription cancelled' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getPlans, getUserSubscriptions, createSubscription, cancelSubscription };
