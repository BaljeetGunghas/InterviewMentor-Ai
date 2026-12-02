const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.FROM_EMAIL || 'noreply@interviewmentor.ai';
const CLIENT = process.env.CLIENT_URL || 'http://localhost:3000';

const sendVerificationEmail = async (email, name, token) => {
  const link = `${CLIENT}/verify-email?token=${token}`;
  if (process.env.NODE_ENV !== 'production') {
    console.log(`\n📧 VERIFY LINK for ${email}:\n${link}\n`);
  }
  return await resend.emails.send({
    from: FROM,
    to: email,
    subject: 'Verify your InterviewMentor AI account',
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#0F172A;color:#E2E8F0;padding:40px;border-radius:16px;">
        <h1 style="color:#A476FF;font-size:24px;margin-bottom:8px;">Welcome, ${name}!</h1>
        <p style="color:#94A3B8;margin-bottom:28px;">Please verify your email address to unlock all features.</p>
        <a href="${link}" style="display:inline-block;background:#7C3AED;color:#fff;padding:14px 28px;border-radius:10px;text-decoration:none;font-weight:600;font-size:15px;">Verify Email Address</a>
        <p style="color:#475569;font-size:12px;margin-top:28px;">Link expires in 24 hours. If you didn't create an account, ignore this email.</p>
      </div>
    `,
  });
};

module.exports = { sendVerificationEmail };
