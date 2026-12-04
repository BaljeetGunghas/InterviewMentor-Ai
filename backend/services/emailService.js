const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.FROM_EMAIL || 'onboarding@resend.dev';
const CLIENT = process.env.CLIENT_URL || 'http://localhost:3000';

const baseTemplate = ({ preheader, body }) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#060D1F;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;">${preheader}</div>
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#060D1F;padding:40px 16px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">

        <!-- Logo header -->
        <tr><td style="padding-bottom:28px;" align="center">
          <table cellpadding="0" cellspacing="0">
            <tr>
              <td style="background:linear-gradient(135deg,#7C3AED,#06B6D4);border-radius:12px;width:40px;height:40px;text-align:center;vertical-align:middle;">
                <span style="color:#fff;font-size:16px;font-weight:800;line-height:40px;">IM</span>
              </td>
              <td style="padding-left:10px;vertical-align:middle;">
                <span style="color:#fff;font-size:18px;font-weight:700;letter-spacing:-0.3px;">InterviewMentor <span style="background:linear-gradient(90deg,#A476FF,#06B6D4);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;">AI</span></span>
              </td>
            </tr>
          </table>
        </td></tr>

        <!-- Card -->
        <tr><td style="background:#0F172A;border-radius:20px;border:1px solid #1E293B;overflow:hidden;">

          <!-- Top gradient bar -->
          <tr><td style="height:4px;background:linear-gradient(90deg,#7C3AED,#06B6D4);font-size:0;line-height:0;">&nbsp;</td></tr>

          <!-- Content -->
          <tr><td style="padding:40px 40px 36px;">
            ${body}
          </td></tr>

        </td></tr>

        <!-- Footer -->
        <tr><td style="padding-top:24px;text-align:center;">
          <p style="margin:0;color:#334155;font-size:12px;line-height:1.6;">
            © 2026 InterviewMentor AI · All rights reserved<br>
            <span style="color:#1E3A5F;">You received this email because an account action was performed.</span>
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

const sendVerificationEmail = async (email, name, token) => {
  const link = `${CLIENT}/verify-email?token=${token}`;
  if (process.env.NODE_ENV !== 'production') {
    console.log(`\n📧 VERIFY LINK for ${email}:\n${link}\n`);
  }
  const body = `
    <div style="text-align:center;margin-bottom:32px;">
      <div style="display:inline-flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:50%;background:rgba(124,58,237,0.15);border:1px solid rgba(124,58,237,0.3);margin-bottom:20px;">
        <span style="font-size:28px;">✉️</span>
      </div>
      <h1 style="margin:0 0 8px;color:#F1F5F9;font-size:24px;font-weight:700;letter-spacing:-0.5px;">Verify your email</h1>
      <p style="margin:0;color:#64748B;font-size:15px;">Almost there, <strong style="color:#94A3B8;">${name}</strong>!</p>
    </div>

    <p style="margin:0 0 28px;color:#94A3B8;font-size:15px;line-height:1.7;text-align:center;">
      Click the button below to verify your email address and unlock full access to your AI interview practice sessions.
    </p>

    <div style="text-align:center;margin-bottom:32px;">
      <a href="${link}" style="display:inline-block;background:linear-gradient(135deg,#7C3AED,#6D28D9);color:#fff;padding:14px 36px;border-radius:12px;text-decoration:none;font-weight:600;font-size:15px;letter-spacing:0.2px;">
        ✓ &nbsp;Verify Email Address
      </a>
    </div>

    <div style="background:#0A1628;border-radius:12px;border:1px solid #1E293B;padding:16px;text-align:center;">
      <p style="margin:0 0 6px;color:#475569;font-size:12px;">Or paste this link in your browser:</p>
      <p style="margin:0;color:#7C3AED;font-size:11px;word-break:break-all;">${link}</p>
    </div>

    <p style="margin:24px 0 0;color:#334155;font-size:12px;text-align:center;line-height:1.6;">
      Link expires in <strong style="color:#475569;">24 hours</strong>. If you didn't create an account, ignore this email.
    </p>`;

  return await resend.emails.send({
    from: FROM,
    to: email,
    subject: 'Verify your InterviewMentor AI account',
    html: baseTemplate({ preheader: 'Verify your email to unlock full access.', body }),
  });
};

const sendPasswordResetEmail = async (email, name, token) => {
  const link = `${CLIENT}/reset-password?token=${token}`;
  if (process.env.NODE_ENV !== 'production') {
    console.log(`\n🔑 RESET LINK for ${email}:\n${link}\n`);
  }
  const body = `
    <div style="text-align:center;margin-bottom:32px;">
      <div style="display:inline-flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:50%;background:rgba(6,182,212,0.1);border:1px solid rgba(6,182,212,0.25);margin-bottom:20px;">
        <span style="font-size:28px;">🔑</span>
      </div>
      <h1 style="margin:0 0 8px;color:#F1F5F9;font-size:24px;font-weight:700;letter-spacing:-0.5px;">Reset your password</h1>
      <p style="margin:0;color:#64748B;font-size:15px;">Hi, <strong style="color:#94A3B8;">${name}</strong></p>
    </div>

    <p style="margin:0 0 28px;color:#94A3B8;font-size:15px;line-height:1.7;text-align:center;">
      We received a request to reset your password. Click below to choose a new one. This link is valid for <strong style="color:#F1F5F9;">15 minutes</strong>.
    </p>

    <div style="text-align:center;margin-bottom:32px;">
      <a href="${link}" style="display:inline-block;background:linear-gradient(135deg,#0891B2,#06B6D4);color:#fff;padding:14px 36px;border-radius:12px;text-decoration:none;font-weight:600;font-size:15px;letter-spacing:0.2px;">
        🔒 &nbsp;Reset Password
      </a>
    </div>

    <div style="background:#0A1628;border-radius:12px;border:1px solid #1E293B;padding:16px;text-align:center;">
      <p style="margin:0 0 6px;color:#475569;font-size:12px;">Or paste this link in your browser:</p>
      <p style="margin:0;color:#06B6D4;font-size:11px;word-break:break-all;">${link}</p>
    </div>

    <div style="margin-top:24px;padding:14px 16px;background:rgba(239,68,68,0.06);border-radius:10px;border:1px solid rgba(239,68,68,0.15);text-align:center;">
      <p style="margin:0;color:#94A3B8;font-size:12px;line-height:1.6;">
        🛡️ &nbsp;If you didn't request a password reset, your account is safe — you can ignore this email.
      </p>
    </div>`;

  return await resend.emails.send({
    from: FROM,
    to: email,
    subject: 'Reset your InterviewMentor AI password',
    html: baseTemplate({ preheader: 'Reset your password — link expires in 15 minutes.', body }),
  });
};

const sendReactivationEmail = async (email, name, token) => {
  const link = `${CLIENT}/reactivate?token=${token}`;
  if (process.env.NODE_ENV !== 'production') {
    console.log(`\n♻️  REACTIVATION LINK for ${email}:\n${link}\n`);
  }
  const body = `
    <div style="text-align:center;margin-bottom:32px;">
      <div style="display:inline-flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:50%;background:rgba(124,58,237,0.1);border:1px solid rgba(124,58,237,0.25);margin-bottom:20px;">
        <span style="font-size:28px;">♻️</span>
      </div>
      <h1 style="margin:0 0 8px;color:#F1F5F9;font-size:24px;font-weight:700;letter-spacing:-0.5px;">Reactivate your account</h1>
      <p style="margin:0;color:#64748B;font-size:15px;">Hi, <strong style="color:#94A3B8;">${name}</strong></p>
    </div>

    <p style="margin:0 0 28px;color:#94A3B8;font-size:15px;line-height:1.7;text-align:center;">
      Click below to reactivate your InterviewMentor AI account. This link is valid for <strong style="color:#F1F5F9;">1 hour</strong>.
    </p>

    <div style="text-align:center;margin-bottom:32px;">
      <a href="${link}" style="display:inline-block;background:linear-gradient(135deg,#7C3AED,#06B6D4);color:#fff;padding:14px 36px;border-radius:12px;text-decoration:none;font-weight:600;font-size:15px;letter-spacing:0.2px;">
        ♻️ &nbsp;Reactivate Account
      </a>
    </div>

    <div style="background:#0A1628;border-radius:12px;border:1px solid #1E293B;padding:16px;text-align:center;">
      <p style="margin:0 0 6px;color:#475569;font-size:12px;">Or paste this link in your browser:</p>
      <p style="margin:0;color:#A476FF;font-size:11px;word-break:break-all;">${link}</p>
    </div>

    <div style="margin-top:24px;padding:14px 16px;background:rgba(124,58,237,0.06);border-radius:10px;border:1px solid rgba(124,58,237,0.15);text-align:center;">
      <p style="margin:0;color:#94A3B8;font-size:12px;line-height:1.6;">
        🛡️ &nbsp;If you didn't request this, you can safely ignore this email.
      </p>
    </div>`;

  return await resend.emails.send({
    from: FROM,
    to: email,
    subject: 'Reactivate your InterviewMentor AI account',
    html: baseTemplate({ preheader: 'Reactivate your account — link expires in 1 hour.', body }),
  });
};

module.exports = { sendVerificationEmail, sendPasswordResetEmail, sendReactivationEmail };
