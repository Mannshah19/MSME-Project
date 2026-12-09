const Notification = require('../models/Notification');

const createNotification = async ({ userId, type, title, message, link, relatedId }) => {
  try {
    await Notification.create({ userId, type, title, message, link, relatedId });
  } catch (err) {
    console.error('Notification creation failed:', err.message);
  }
};

module.exports = { createNotification };
