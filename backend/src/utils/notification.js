const Notification = require('../models/Notification');
const User = require('../models/User');
const { sendEmail } = require('./email');

const createNotification = async ({ userId, type, title, message, link, relatedId, emailSubject, emailHtml }) => {
  try {
    const notification = await Notification.create({ userId, type, title, message, link, relatedId });
    void User.findById(userId).select('name email').then((user) => {
      if (!user?.email) return;
      return sendEmail({
        to: user.email,
        subject: emailSubject || `${title} - VyaparSetu`,
        html: emailHtml || `<h2>${title}</h2><p>Hello ${user.name || 'there'},</p><p>${message}</p><p>Open your VyaparSetu workspace for more details.</p>`,
      });
    }).catch((err) => console.error('Notification email failed:', err.message));
    return notification;
  } catch (err) {
    console.error('Notification creation failed:', err.message);
  }
};

module.exports = { createNotification };
