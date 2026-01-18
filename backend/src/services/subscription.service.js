const db = require('../config/database');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const checkSubscriptionRenewals = async () => {
  try {
    const result = await db.query(
      `SELECT s.*, u.stripe_customer_id 
       FROM subscriptions s 
       JOIN users u ON s.user_id = u.id 
       WHERE s.status = 'active' 
       AND s.next_billing_date <= NOW() + INTERVAL '1 day'
       AND s.next_billing_date > NOW()`
    );

    for (const sub of result.rows) {
      try {
        const subscription = await stripe.subscriptions.retrieve(sub.stripe_subscription_id);
        
        if (subscription.status === 'active') {
          const nextBillingDate = new Date(subscription.current_period_end * 1000);
          await db.query(
            'UPDATE subscriptions SET next_billing_date = $1 WHERE id = $2',
            [nextBillingDate, sub.id]
          );
        } else {
          await db.query(
            'UPDATE subscriptions SET status = $1 WHERE id = $2',
            [subscription.status, sub.id]
          );
        }
      } catch (error) {
        console.error(`Error processing subscription ${sub.id}:`, error);
      }
    }

    console.log(`Processed ${result.rows.length} subscription renewals`);
  } catch (error) {
    console.error('Error in checkSubscriptionRenewals:', error);
  }
};

module.exports = { checkSubscriptionRenewals };
