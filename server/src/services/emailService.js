import nodemailer from 'nodemailer';

let customTransporterFactory = null;

/**
 * Override transporter creation in automated tests without modifying production behavior.
 * Pass null to restore default Gmail SMTP transporter.
 */
export function setTransporterForTesting(factoryOrTransport) {
  customTransporterFactory = factoryOrTransport;
}

const PLACEHOLDER_VALUES = new Set([
  'your-gmail-address@gmail.com',
  'your-16-char-gmail-app-password',
  'replace-with-gmail-user',
  'replace-with-gmail-app-password',
]);

export function getEmailConfig() {
  const gmailUser = (process.env.GMAIL_USER || '').trim();
  const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD || '').trim();
  const supportEmail = (process.env.SUPPORT_EMAIL || gmailUser || '').trim();
  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').trim().replace(/\/+$/, '');

  if (
    !gmailUser ||
    !gmailAppPassword ||
    PLACEHOLDER_VALUES.has(gmailUser.toLowerCase()) ||
    PLACEHOLDER_VALUES.has(gmailAppPassword.toLowerCase())
  ) {
    const err = new Error(
      'Email service is not configured. Set valid GMAIL_USER and GMAIL_APP_PASSWORD environment variables.'
    );
    err.code = 'EMAIL_CONFIG_MISSING';
    err.statusCode = 503;
    throw err;
  }

  return {
    gmailUser,
    gmailAppPassword,
    supportEmail: supportEmail || gmailUser,
    clientUrl,
  };
}

function createTransporter(config) {
  if (customTransporterFactory) {
    return typeof customTransporterFactory === 'function'
      ? customTransporterFactory(config)
      : customTransporterFactory;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: config.gmailUser,
      pass: config.gmailAppPassword,
    },
  });
}

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHeader(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

function wrapSmtpError(error, fallbackMessage) {
  if (error?.code === 'EMAIL_CONFIG_MISSING') {
    return error;
  }
  const wrapped = new Error(fallbackMessage);
  wrapped.code = 'SMTP_DELIVERY_FAILED';
  wrapped.statusCode = 502;
  wrapped.cause = error;
  return wrapped;
}

/**
 * Verify SMTP connectivity with current Gmail configuration.
 */
export async function verifySmtpConnection() {
  const config = getEmailConfig();
  const transporter = createTransporter(config);
  await transporter.verify();
  return true;
}

/**
 * Send support ticket emails:
 * 1. Notification email to the AgriSphere support team (with optional screenshot attachment)
 * 2. Confirmation email to the farmer with their unique ticket ID
 */
export async function sendSupportTicketEmails({
  ticketId,
  name,
  email,
  category,
  subject,
  description,
  location,
  attachment = null,
}) {
  const config = getEmailConfig();
  const transporter = createTransporter(config);

  const safeTicketId = sanitizeHeader(ticketId);
  const safeCategory = sanitizeHeader(category);
  const safeSubject = sanitizeHeader(subject);
  const safeName = sanitizeHeader(name);
  const safeLocation = sanitizeHeader(location || 'Not specified');
  const submittedAt = new Date().toISOString();

  const attachments = attachment
    ? [
        {
          filename: sanitizeHeader(attachment.originalname || 'attachment'),
          content: attachment.buffer,
          contentType: attachment.mimetype,
        },
      ]
    : [];

  const teamHtml = `
    <div style="font-family: Arial, sans-serif; color: #1F2937; max-width: 640px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #14532D; color: #FFFFFF; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 18px;">New AgriSphere Farmer Support Ticket</h2>
        <p style="margin: 6px 0 0; font-size: 13px; color: #BBF7D0;">Ticket Reference: <strong>${escapeHtml(safeTicketId)}</strong></p>
      </div>
      <div style="padding: 24px; background-color: #FFFFFF;">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 16px;">
          <tr><td style="padding: 6px 0; color: #64748B; width: 150px;"><strong>Farmer Name</strong></td><td style="padding: 6px 0;">${escapeHtml(safeName)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;"><strong>Registered Email</strong></td><td style="padding: 6px 0;">${escapeHtml(email)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;"><strong>Category</strong></td><td style="padding: 6px 0;">${escapeHtml(safeCategory)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;"><strong>Location</strong></td><td style="padding: 6px 0;">${escapeHtml(safeLocation)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;"><strong>Submitted At</strong></td><td style="padding: 6px 0;">${escapeHtml(submittedAt)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;"><strong>Attachment</strong></td><td style="padding: 6px 0;">${attachment ? escapeHtml(attachment.originalname) : 'None'}</td></tr>
        </table>
        <div style="background-color: #F8FAF6; border: 1px solid #E2E8F0; border-radius: 8px; padding: 14px;">
          <p style="margin: 0 0 6px; font-size: 13px; font-weight: bold; color: #14532D;">Subject: ${escapeHtml(safeSubject)}</p>
          <p style="margin: 0; font-size: 13px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(description)}</p>
        </div>
      </div>
    </div>
  `;

  const teamText = [
    `New AgriSphere Farmer Support Ticket`,
    `Ticket ID: ${safeTicketId}`,
    `Farmer Name: ${safeName}`,
    `Registered Email: ${email}`,
    `Category: ${safeCategory}`,
    `Location: ${safeLocation}`,
    `Submitted At: ${submittedAt}`,
    `Attachment: ${attachment ? attachment.originalname : 'None'}`,
    ``,
    `Subject: ${safeSubject}`,
    `Description:`,
    description,
  ].join('\n');

  const farmerHtml = `
    <div style="font-family: Arial, sans-serif; color: #1F2937; max-width: 640px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #15803D; color: #FFFFFF; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 18px;">AgriSphere Kisan Support</h2>
        <p style="margin: 6px 0 0; font-size: 13px; color: #DCFCE7;">We have received your support request</p>
      </div>
      <div style="padding: 24px; background-color: #FFFFFF; font-size: 14px; line-height: 1.6;">
        <p style="margin-top: 0;">Namaste <strong>${escapeHtml(safeName)}</strong>,</p>
        <p>Thank you for contacting AgriSphere Support. Your request has been logged and assigned to our support team.</p>
        <div style="background-color: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 14px; margin: 16px 0;">
          <p style="margin: 0 0 6px; font-size: 13px;"><strong>Support Ticket ID:</strong> <span style="color: #14532D;">${escapeHtml(safeTicketId)}</span></p>
          <p style="margin: 0 0 6px; font-size: 13px;"><strong>Category:</strong> ${escapeHtml(safeCategory)}</p>
          <p style="margin: 0; font-size: 13px;"><strong>Subject:</strong> ${escapeHtml(safeSubject)}</p>
        </div>
        <p style="font-size: 13px; color: #475569;">Our team typically responds within <strong>24 hours</strong>. Please keep your Ticket ID handy for any follow-up.</p>
        <p style="font-size: 12px; color: #64748B; border-top: 1px solid #E2E8F0; padding-top: 12px; margin-bottom: 0;">
          For urgent farming assistance, you can also call the National Kisan Call Centre (KCC) toll-free at <strong>1800-180-1551</strong> (6:00 AM - 10:00 PM).
        </p>
      </div>
    </div>
  `;

  const farmerText = [
    `Namaste ${safeName},`,
    ``,
    `Thank you for contacting AgriSphere Support. Your request has been logged.`,
    `Ticket ID: ${safeTicketId}`,
    `Category: ${safeCategory}`,
    `Subject: ${safeSubject}`,
    ``,
    `Our team typically responds within 24 hours. Please keep your Ticket ID for reference.`,
    `National Kisan Call Centre (Toll-Free): 1800-180-1551`,
  ].join('\n');

  try {
    const teamInfo = await transporter.sendMail({
      from: `"AgriSphere Helpdesk" <${config.gmailUser}>`,
      to: config.supportEmail,
      replyTo: email,
      subject: `[${safeTicketId}] [${safeCategory}] ${safeSubject}`,
      text: teamText,
      html: teamHtml,
      attachments,
    });

    const farmerInfo = await transporter.sendMail({
      from: `"AgriSphere Support" <${config.gmailUser}>`,
      to: email,
      replyTo: config.supportEmail,
      subject: `[AgriSphere Support #${safeTicketId}] Request Received: ${safeSubject}`,
      text: farmerText,
      html: farmerHtml,
    });

    return {
      supportMessageId: teamInfo?.messageId || null,
      confirmationMessageId: farmerInfo?.messageId || null,
    };
  } catch (error) {
    console.error('[EMAIL SERVICE SUPPORT ERROR]', error);
    throw wrapSmtpError(
      error,
      'Failed to deliver support ticket email via SMTP. Please verify your email address or try again later.'
    );
  }
}

/**
 * Send a secure, single-use password reset link email.
 * Never includes user passwords or raw secrets other than the one-time reset URL.
 */
export async function sendPasswordResetEmail({
  email,
  fullName,
  resetUrl,
  expiresInMinutes = 30,
}) {
  const config = getEmailConfig();
  const transporter = createTransporter(config);
  const safeName = sanitizeHeader(fullName || 'Farmer');

  const html = `
    <div style="font-family: Arial, sans-serif; color: #1F2937; max-width: 600px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #14532D; color: #FFFFFF; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 18px;">AgriSphere Password Reset</h2>
        <p style="margin: 6px 0 0; font-size: 13px; color: #BBF7D0;">Account Recovery Verification</p>
      </div>
      <div style="padding: 24px; background-color: #FFFFFF; font-size: 14px; line-height: 1.6;">
        <p style="margin-top: 0;">Hello <strong>${escapeHtml(safeName)}</strong>,</p>
        <p>We received a request to reset the password for your AgriSphere account. Click the button below to choose a new password:</p>
        <div style="text-align: center; margin: 24px 0;">
          <a href="${escapeHtml(resetUrl)}" style="display: inline-block; background-color: #15803D; color: #FFFFFF; text-decoration: none; font-weight: bold; padding: 12px 24px; border-radius: 8px; font-size: 14px;">
            Reset My Password
          </a>
        </div>
        <p style="font-size: 12px; color: #475569;">Or copy and paste this link into your browser:</p>
        <p style="font-size: 12px; word-break: break-all; background-color: #F8FAF6; padding: 10px; border-radius: 6px; border: 1px solid #E2E8F0; color: #14532D;">
          ${escapeHtml(resetUrl)}
        </p>
        <p style="font-size: 13px; color: #475569;">
          This link is valid for <strong>${Number(expiresInMinutes)} minutes</strong> and can only be used once.
        </p>
        <p style="font-size: 12px; color: #64748B; border-top: 1px solid #E2E8F0; padding-top: 12px; margin-bottom: 0;">
          If you did not request a password reset, you can safely ignore this email. Your password has not been changed.
        </p>
      </div>
    </div>
  `;

  const text = [
    `Hello ${safeName},`,
    ``,
    `We received a request to reset the password for your AgriSphere account.`,
    `Open the link below to set a new password (valid for ${expiresInMinutes} minutes, single use):`,
    resetUrl,
    ``,
    `If you did not request a password reset, please ignore this email.`,
  ].join('\n');

  try {
    const info = await transporter.sendMail({
      from: `"AgriSphere Security" <${config.gmailUser}>`,
      to: email,
      replyTo: config.supportEmail,
      subject: 'AgriSphere Password Reset Instructions',
      text,
      html,
    });

    return {
      messageId: info?.messageId || null,
    };
  } catch (error) {
    console.error('[EMAIL SERVICE RESET ERROR]', error);
    throw wrapSmtpError(
      error,
      'Unable to send password reset email at this time. Please try again later.'
    );
  }
}
