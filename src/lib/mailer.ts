import nodemailer from 'nodemailer';

export function createTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
}

export function buildEmailHtml(body: string, agencyName: string, agencyWebsite: string): string {
  return `<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a1a;">
  ${body}
  <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
  <p style="font-size: 13px; color: #666;">
    <strong>${agencyName}</strong><br/>
    ${agencyWebsite ? `<a href="${agencyWebsite}" style="color: #2563eb;">${agencyWebsite}</a>` : ''}
  </p>
</body>
</html>`;
}
