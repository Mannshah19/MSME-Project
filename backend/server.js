require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const path = require('path');
const connectDB = require('./src/config/db');
const { errorHandler, notFound } = require('./src/middleware/errorHandler');

connectDB();
const { renewDueSubscriptions } = require('./src/controllers/subscriptionController');
const { sendDueReminders } = require('./src/controllers/delayedPaymentController');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(morgan('dev'));
app.use(express.json({
  verify: (req, res, buffer) => {
    if (req.originalUrl === '/api/payments/webhook') req.rawBody = buffer;
  },
}));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/categories', require('./src/routes/categories'));
app.use('/api/services', require('./src/routes/services'));
app.use('/api/requests', require('./src/routes/requests'));
app.use('/api/providers', require('./src/routes/providers'));
app.use('/api/subscriptions', require('./src/routes/subscriptions'));
app.use('/api/payments', require('./src/routes/payments'));
app.use('/api/reviews', require('./src/routes/reviews'));
app.use('/api/complaints', require('./src/routes/complaints'));
app.use('/api/delayed-payments', require('./src/routes/delayedPayments'));
app.use('/api/notifications', require('./src/routes/notifications'));
app.use('/api/assistant', require('./src/routes/assistant'));
app.use('/api/admin', require('./src/routes/admin'));

app.get('/api/health', (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;

  res.status(databaseReady ? 200 : 503).json({
    status: databaseReady ? 'VyaparSetu API running' : 'Database unavailable',
    database: databaseReady ? 'connected' : 'disconnected',
    timestamp: new Date(),
  });
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

const runSubscriptionRenewals = () => renewDueSubscriptions().catch(err => console.error('Subscription renewal failed:', err.message));
setTimeout(runSubscriptionRenewals, 5000);
setInterval(runSubscriptionRenewals, 60 * 60 * 1000);
const runDueReminders = () => sendDueReminders().catch(err => console.error('Due reminder job failed:', err.message));
setTimeout(runDueReminders, 10000);
setInterval(runDueReminders, 24 * 60 * 60 * 1000);
