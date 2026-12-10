const nodemailer = require('nodemailer');

const smtpPort = Number(process.env.EMAIL_PORT || 587);
const smtpSecure = process.env.EMAIL_SECURE === 'true' || smtpPort === 465;

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: smtpPort,
  secure: smtpSecure,
  requireTLS: !smtpSecure,
  auth: {
    user: process.env.EMAIL_USER,
    pass: (process.env.EMAIL_PASS || '').replace(/\s+/g, ''),
  },
  connectionTimeout: 5000,
  greetingTimeout: 5000,
  socketTimeout: 5000,
});

const sendEmail = async ({ to, subject, html }) => {
  const configured = process.env.EMAIL_USER &&
    process.env.EMAIL_PASS &&
    !process.env.EMAIL_USER.startsWith('your_') &&
    !process.env.EMAIL_PASS.startsWith('your_');
  if (!configured) return false;

  await transporter.sendMail({
    from: `"VyaparSetu" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
  return true;
};

const emailTemplates = {
  welcome: (name) => `<h2>Welcome to VyaparSetu, ${name}!</h2><p>Your account has been created successfully. Start exploring verified CA and compliance services for your business.</p>`,
  requestCreated: (requestNumber, serviceName) => `<h2>Service Request Created</h2><p>Your request <strong>${requestNumber}</strong> for <strong>${serviceName}</strong> has been created. Please upload the required documents to proceed.</p>`,
  documentVerified: (docType) => `<h2>Document Verified</h2><p>Your document <strong>${docType}</strong> has been verified by the service provider.</p>`,
  taskCompleted: (requestNumber) => `<h2>Task Completed</h2><p>Your service request <strong>${requestNumber}</strong> has been completed. Please download your deliverables and submit a review.</p>`,
  subscriptionRenewal: (serviceName, date) => `<h2>Subscription Renewal Reminder</h2><p>Your subscription for <strong>${serviceName}</strong> will renew on <strong>${date}</strong>.</p>`,
  paymentConfirmation: (name, amount, paymentId) => `<h2>Payment received</h2><p>Hello ${name},</p><p>We received your payment of <strong>₹${Number(amount).toLocaleString('en-IN')}</strong>.</p><p>Payment reference: <strong>${paymentId}</strong></p><p>Your VyaparSetu workspace has been updated. You can continue from your request dashboard.</p>`,
  providerVerified: (name) => `<h2>Profile Verified!</h2><p>Congratulations ${name}! Your professional profile has been verified. You can now receive client requests.</p>`,
  passwordReset: (resetUrl) => `<h2>Password Reset</h2><p>Click the link below to reset your password. This link expires in 10 minutes.</p><a href="${resetUrl}">Reset Password</a>`,
};

module.exports = { sendEmail, emailTemplates };
