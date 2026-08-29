import nodemailer from 'nodemailer';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

let transporter = null;

export const getMailer = async () => {
  if (transporter) return transporter;

  if (env.NODE_ENV === 'test' || !env.SMTP_USER) {
    // In test or unconfigured mode, use ethereal or dummy transport
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: env.SMTP_USER || 'mock_user',
        pass: env.SMTP_PASS || 'mock_pass',
      },
    });
  } else {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }

  return transporter;
};

export const sendEmail = async ({ to, subject, html, text, attachments = [] }) => {
  try {
    if (env.NODE_ENV === 'test') {
      logger.info(`[TEST MODE] Email simulated to: ${to}, subject: ${subject}`);
      return { messageId: 'test-msg-id-12345', success: true };
    }

    const mail = await getMailer();
    const info = await mail.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      text: text || '',
      html: html || text,
      attachments,
    });
    logger.info(`📧 Email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    logger.error(`❌ Email send failed to ${to}: ${error.message}`);
    // Non-blocking degradation as per PRD Section 9
    return { success: false, error: error.message };
  }
};
