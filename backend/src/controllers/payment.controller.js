const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const db = require('../config/database');

const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object);
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Error handling webhook:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
};

const handleInvoicePaymentSucceeded = async (invoice) => {
  const subscriptionId = invoice.subscription;
  
  await db.query(
    'UPDATE subscriptions SET status = $1 WHERE stripe_subscription_id = $2',
    ['active', subscriptionId]
  );

  console.log(`Payment succeeded for subscription ${subscriptionId}`);
};

const handleInvoicePaymentFailed = async (invoice) => {
  const subscriptionId = invoice.subscription;
  
  await db.query(
    'UPDATE subscriptions SET status = $1 WHERE stripe_subscription_id = $2',
    ['past_due', subscriptionId]
  );

  console.log(`Payment failed for subscription ${subscriptionId}`);
};

const handleSubscriptionDeleted = async (subscription) => {
  await db.query(
    'UPDATE subscriptions SET status = $1, cancelled_at = NOW() WHERE stripe_subscription_id = $2',
    ['cancelled', subscription.id]
  );
};

const handleSubscriptionUpdated = async (subscription) => {
  const nextBillingDate = new Date(subscription.current_period_end * 1000);
  
  await db.query(
    'UPDATE subscriptions SET status = $1, next_billing_date = $2 WHERE stripe_subscription_id = $3',
    [subscription.status, nextBillingDate, subscription.id]
  );
};

const createPaymentIntent = async (req, res) => {
  try {
    const { amount } = req.body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100,
      currency: 'usd',
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { handleWebhook, createPaymentIntent };
