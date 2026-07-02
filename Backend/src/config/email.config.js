import { Resend } from "resend";
import nodemailer from "nodemailer";

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";
const FROM_NAME = process.env.RESEND_FROM_NAME || "Medistro";

// ── SMTP Transporter Configuration (Optional alternative for Gmail/Outlook etc.) ──
let smtpTransporter = null;
const isSmtpConfigured = !!(process.env.SMTP_USER && process.env.SMTP_PASS);

if (isSmtpConfigured) {
    smtpTransporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: parseInt(process.env.SMTP_PORT || "465", 10),
        secure: process.env.SMTP_SECURE === "true" || process.env.SMTP_PORT === "465",
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
}

// Initialize Resend
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export const sendEmail = async ({ to, subject, html }) => {
    let emailSent = false;
    let errorDetails = null;

    try {
        if (isSmtpConfigured && smtpTransporter) {
            // Send via SMTP (Nodemailer)
            const mailOptions = {
                from: `"${process.env.SMTP_FROM_NAME || FROM_NAME}" <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER}>`,
                to,
                subject,
                html,
            };
            await smtpTransporter.sendMail(mailOptions);
            emailSent = true;
            console.log(`✉️ Email successfully sent to ${to} via SMTP!`);
        } else if (resend) {
            // Send via Resend API
            const response = await resend.emails.send({
                from: `${FROM_NAME} <${FROM_EMAIL}>`,
                to,
                subject,
                html,
            });

            // Resend API returns { data, error } instead of throwing on delivery failures
            if (response.error) {
                errorDetails = response.error;
            } else {
                emailSent = true;
                console.log(`✉️ Email successfully sent to ${to} via Resend!`);
            }
        } else {
            errorDetails = { message: "Neither SMTP nor Resend API key is configured in .env" };
        }
    } catch (err) {
        errorDetails = err;
    }

    if (!emailSent) {
        console.warn(`\n⚠️ EMAIL ERROR: Could not send email to ${to}.`);
        if (errorDetails) {
            console.warn(`Details:`, errorDetails.message || errorDetails);
        }
        console.warn(`📧 FALLBACK: Mock email logged to console instead.`);
        console.log(`================================`);
        console.log(`To: ${to}\nSubject: ${subject}`);
        
        // Extract OTP using regex just to print it clearly in console
        const otpMatch = html.match(/>(\d{6})</);
        if (otpMatch) {
            console.log(`\n🔑 YOUR OTP IS: ${otpMatch[1]}\n`);
        }
        console.log(`================================\n`);
    }
};

/**
 * Email HTML templates
 */
export const emailTemplates = {
    verificationOTP: (username, otp) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Verify Your Email</title>
    </head>
    <body style="margin:0;padding:0;background:#F0F4FF;font-family:'Inter',Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#F0F4FF;padding:40px 0;">
        <tr><td align="center">
          <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;box-shadow:0 4px 24px rgba(21,101,192,0.10);overflow:hidden;">
            <tr>
              <td style="background:linear-gradient(135deg,#1565C0,#1976D2);padding:32px 40px;text-align:center;">
                <h1 style="color:#fff;margin:0;font-size:26px;font-weight:700;letter-spacing:-0.5px;">💊 Medistro</h1>
                <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">Medicine Distribution Platform</p>
              </td>
            </tr>
            <tr>
              <td style="padding:40px;">
                <h2 style="color:#1565C0;margin:0 0 12px;font-size:22px;font-weight:700;">Verify Your Email Address</h2>
                <p style="color:#374151;margin:0 0 24px;font-size:15px;line-height:1.6;">Hi <strong>${username}</strong>, welcome to Medistro! Use the OTP below to verify your email address. It expires in <strong>10 minutes</strong>.</p>
                <div style="text-align:center;margin:32px 0;">
                  <div style="display:inline-block;background:#EFF6FF;border:2px dashed #1976D2;border-radius:12px;padding:24px 48px;">
                    <p style="margin:0 0 4px;color:#6B7280;font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:600;">Your OTP Code</p>
                    <h1 style="margin:0;font-size:42px;font-weight:800;color:#1565C0;letter-spacing:10px;">${otp}</h1>
                  </div>
                </div>
                <p style="color:#6B7280;font-size:13px;line-height:1.6;margin:0;">If you did not create an account with Medistro, please ignore this email. Never share this OTP with anyone.</p>
              </td>
            </tr>
            <tr>
              <td style="background:#F9FAFB;padding:20px 40px;border-top:1px solid #E5E7EB;">
                <p style="margin:0;color:#9CA3AF;font-size:12px;text-align:center;">© 2024 Medistro · Medicine Distribution Platform</p>
              </td>
            </tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
    `,

    passwordResetOTP: (username, otp) => `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><title>Reset Your Password</title></head>
    <body style="margin:0;padding:0;background:#F0F4FF;font-family:'Inter',Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#F0F4FF;padding:40px 0;">
        <tr><td align="center">
          <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;box-shadow:0 4px 24px rgba(21,101,192,0.10);overflow:hidden;">
            <tr>
              <td style="background:linear-gradient(135deg,#0288D1,#1565C0);padding:32px 40px;text-align:center;">
                <h1 style="color:#fff;margin:0;font-size:26px;font-weight:700;">💊 Medistro</h1>
                <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">Password Reset Request</p>
              </td>
            </tr>
            <tr>
              <td style="padding:40px;">
                <h2 style="color:#1565C0;margin:0 0 12px;font-size:22px;font-weight:700;">Reset Your Password</h2>
                <p style="color:#374151;margin:0 0 24px;font-size:15px;line-height:1.6;">Hi <strong>${username}</strong>, use the OTP below to reset your password. It expires in <strong>15 minutes</strong>.</p>
                <div style="text-align:center;margin:32px 0;">
                  <div style="display:inline-block;background:#EFF6FF;border:2px dashed #0288D1;border-radius:12px;padding:24px 48px;">
                    <p style="margin:0 0 4px;color:#6B7280;font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:600;">Reset OTP</p>
                    <h1 style="margin:0;font-size:42px;font-weight:800;color:#0288D1;letter-spacing:10px;">${otp}</h1>
                  </div>
                </div>
                <p style="color:#6B7280;font-size:13px;line-height:1.6;margin:0;">If you did not request a password reset, please ignore this email and your password will remain unchanged.</p>
              </td>
            </tr>
            <tr>
              <td style="background:#F9FAFB;padding:20px 40px;border-top:1px solid #E5E7EB;">
                <p style="margin:0;color:#9CA3AF;font-size:12px;text-align:center;">© 2024 Medistro · Medicine Distribution Platform</p>
              </td>
            </tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
    `,

    orderConfirmation: (username, order) => `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><title>Order Confirmed</title></head>
    <body style="margin:0;padding:0;background:#F0F4FF;font-family:'Inter',Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#F0F4FF;padding:40px 0;">
        <tr><td align="center">
          <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;box-shadow:0 4px 24px rgba(21,101,192,0.10);overflow:hidden;">
            <tr>
              <td style="background:linear-gradient(135deg,#00897B,#1565C0);padding:32px 40px;text-align:center;">
                <div style="font-size:48px;margin-bottom:8px;">✅</div>
                <h1 style="color:#fff;margin:0;font-size:24px;font-weight:700;">Order Confirmed!</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:40px;">
                <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 24px;">Hi <strong>${username}</strong>, your order has been placed successfully!</p>
                <div style="background:#F9FAFB;border-radius:10px;padding:20px;margin-bottom:24px;">
                  <p style="margin:0 0 8px;color:#6B7280;font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:600;">Order Details</p>
                  <p style="margin:4px 0;color:#1565C0;font-size:16px;font-weight:700;">Order ID: #${order.orderId}</p>
                  <p style="margin:4px 0;color:#374151;font-size:14px;">Total Amount: <strong>PKR ${order.totalAmount?.toLocaleString()}</strong></p>
                  <p style="margin:4px 0;color:#374151;font-size:14px;">Status: <span style="color:#00897B;font-weight:600;">Pending</span></p>
                </div>
                <p style="color:#6B7280;font-size:13px;line-height:1.6;margin:0;">You will receive updates as your order is processed. Thank you for choosing Medistro!</p>
              </td>
            </tr>
            <tr>
              <td style="background:#F9FAFB;padding:20px 40px;border-top:1px solid #E5E7EB;">
                <p style="margin:0;color:#9CA3AF;font-size:12px;text-align:center;">© 2024 Medistro · Medicine Distribution Platform</p>
              </td>
            </tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
    `,
};
