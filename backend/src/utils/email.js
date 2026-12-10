const nodemailer = require('nodemailer');

const smtpProvider = process.env.EMAIL_PROVIDER || 'gmail';
const smtpPort = Number(process.env.EMAIL_PORT || (smtpProvider === 'resend' ? 465 : 587));
const smtpSecure = process.env.EMAIL_SECURE === 'true' || smtpPort === 465;
const smtpHost = process.env.EMAIL_HOST || (smtpProvider === 'resend' ? 'smtp.resend.com' : 'smtp.gmail.com');
const smtpUser = process.env.EMAIL_USER || (smtpProvider === 'resend' ? 'resend' : '');
const smtpPass = (process.env.EMAIL_PASS || process.env.RESEND_API_KEY || '').replace(/\s+/g, '');
const smtpFrom = process.env.EMAIL_FROM || (smtpProvider === 'resend'
  ? 'VyaparSetu <onboarding@resend.dev>'
  : `"VyaparSetu" <${smtpUser}>`);

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  requireTLS: !smtpSecure,
  auth: {
    user: smtpUser,
    pass: smtpPass,
  },
  connectionTimeout: 5000,
  greetingTimeout: 5000,
  socketTimeout: 5000,
});

const sendEmail = async ({ to, subject, html }) => {
  const configured = smtpUser && smtpPass &&
    !smtpUser.startsWith('your_') &&
    !smtpPass.startsWith('your_');
  if (!configured) return false;

  await transporter.sendMail({
    from: smtpFrom,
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
  providerRejected: (name, reason) => `<h2>Profile Verification Update</h2><p>Hello ${name},</p><p>Your professional profile was not approved at this time.</p><p><strong>Reason:</strong> ${reason || 'Please review your submitted details and documents.'}</p><p>You can update your profile and submit it again for review.</p>`,
  providerSuspended: (name) => `<h2>Profile Status Update</h2><p>Hello ${name},</p><p>Your professional profile has been temporarily suspended by the VyaparSetu team. Please contact support if you need help.</p>`,
  providerActivated: (name) => `<h2>Profile Reactivated</h2><p>Hello ${name},</p><p>Your VyaparSetu professional profile is active again.</p>`,
  serviceApproved: (providerName, serviceName) => `<h2>Service Approved</h2><p>Hello ${providerName},</p><p>Your service <strong>${serviceName}</strong> has been approved and is now visible in the marketplace.</p>`,
  serviceRejected: (providerName, serviceName) => `<h2>Service Needs Updates</h2><p>Hello ${providerName},</p><p>Your service <strong>${serviceName}</strong> was not approved. Please review the service details and submit an updated version.</p>`,
  accountStatusChanged: (name, isActive) => `<h2>Account Status Update</h2><p>Hello ${name},</p><p>Your VyaparSetu account is now <strong>${isActive ? 'active' : 'temporarily suspended'}</strong>.</p>`,
  complaintResolved: (name, resolution) => `<h2>Complaint Resolved</h2><p>Hello ${name},</p><p>Your complaint has been resolved.</p><p><strong>Resolution:</strong> ${resolution}</p>`,
  passwordReset: (resetUrl) => `<h2>Password Reset</h2><p>Click the link below to reset your password. This link expires in 10 minutes.</p><a href="${resetUrl}">Reset Password</a>`,
};

module.exports = { sendEmail, emailTemplates };
