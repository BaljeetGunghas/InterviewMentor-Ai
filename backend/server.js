const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

const ALLOWED_ORIGINS = [
  process.env.CLIENT_URL,
  /\.netlify\.app$/,
  /\.vercel\.app$/,
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true); // server-to-server / curl
    const ok = ALLOWED_ORIGINS.some(o =>
      typeof o === 'string' ? o === origin : o.test(origin)
    );
    cb(ok ? null : new Error('CORS not allowed'), ok);
  },
  credentials: true,
}));
app.use(express.json());

// Health check
const BUILD_DATE = new Date().toISOString();
const pkg = require('./package.json');

app.get('/', (req, res) => {
  const uptime  = Math.floor(process.uptime());
  const hours   = Math.floor(uptime / 3600);
  const minutes = Math.floor((uptime % 3600) / 60);
  const seconds = uptime % 60;
  const uptimeStr = [
    hours   ? `${hours}h`   : '',
    minutes ? `${minutes}m` : '',
    `${seconds}s`,
  ].filter(Boolean).join(' ');

  const mem = process.memoryUsage();
  const mbUsed = (mem.heapUsed / 1024 / 1024).toFixed(1);
  const mbTotal = (mem.heapTotal / 1024 / 1024).toFixed(1);

  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>InterviewMentor AI — API Status</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #0F172A;
      color: #F1F5F9;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .card {
      background: #1E293B;
      border: 1px solid #334155;
      border-radius: 20px;
      padding: 40px;
      width: 100%;
      max-width: 520px;
      box-shadow: 0 25px 50px rgba(0,0,0,0.5);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 28px;
    }
    .brand-icon {
      width: 40px; height: 40px;
      background: #7C3AED;
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      font-size: 20px;
    }
    .brand-name { font-size: 15px; font-weight: 700; color: #F1F5F9; }
    .brand-sub  { font-size: 11px; color: #64748B; margin-top: 1px; }

    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: #052e16;
      border: 1px solid #166534;
      color: #4ade80;
      border-radius: 999px;
      padding: 6px 14px;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 24px;
    }
    .dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      background: #22c55e;
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50%       { opacity: 0.4; }
    }

    h1 {
      font-size: 22px;
      font-weight: 800;
      color: #F1F5F9;
      margin-bottom: 6px;
      letter-spacing: -0.3px;
    }
    .subtitle {
      font-size: 13px;
      color: #64748B;
      margin-bottom: 28px;
    }

    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 24px;
    }
    .stat {
      background: #0F172A;
      border: 1px solid #1E293B;
      border-radius: 12px;
      padding: 14px 16px;
    }
    .stat-label {
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #475569;
      margin-bottom: 5px;
    }
    .stat-value {
      font-size: 15px;
      font-weight: 700;
      color: #F1F5F9;
    }
    .stat-value.purple { color: #A476FF; }
    .stat-value.cyan   { color: #06B6D4; }
    .stat-value.green  { color: #4ade80; }
    .stat-value.amber  { color: #F59E0B; }

    .divider {
      border: none;
      border-top: 1px solid #1E293B;
      margin: 20px 0;
    }

    .footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11px;
      color: #475569;
    }
    .footer a {
      color: #7C3AED;
      text-decoration: none;
      font-weight: 600;
    }
    .footer a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">
      <div class="brand-icon">🤖</div>
      <div>
        <div class="brand-name">InterviewMentor AI</div>
        <div class="brand-sub">Backend API Server</div>
      </div>
    </div>

    <div class="status-badge">
      <span class="dot"></span>
      All systems operational
    </div>

    <h1>API is running</h1>
    <p class="subtitle">All routes are live and accepting requests.</p>

    <div class="grid">
      <div class="stat">
        <div class="stat-label">Version</div>
        <div class="stat-value purple">v${pkg.version}</div>
      </div>
      <div class="stat">
        <div class="stat-label">Environment</div>
        <div class="stat-value cyan">${process.env.NODE_ENV || 'development'}</div>
      </div>
      <div class="stat">
        <div class="stat-label">Uptime</div>
        <div class="stat-value green">${uptimeStr}</div>
      </div>
      <div class="stat">
        <div class="stat-label">Memory</div>
        <div class="stat-value amber">${mbUsed} / ${mbTotal} MB</div>
      </div>
      <div class="stat" style="grid-column: span 2">
        <div class="stat-label">Build Date</div>
        <div class="stat-value" style="font-size:13px; color:#94A3B8">${BUILD_DATE}</div>
      </div>
    </div>

    <hr class="divider" />

    <div class="footer">
      <span>Node ${process.version}</span>
      <a href="/api/roles">Test an endpoint →</a>
    </div>
  </div>
</body>
</html>`);
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/plans', require('./routes/plans'));
app.use('/api/roles', require('./routes/roles'));
app.use('/api/interview', require('./routes/interview'));
app.use('/api/sessions', require('./routes/sessions'));
app.use('/api/user', require('./routes/user'));
app.use('/api/payment', require('./routes/payment'));
app.use('/api/anam',    require('./routes/anam'));
app.use('/api/tts',     require('./routes/tts'));
app.use('/api/config',  require('./routes/config'));
app.use('/api/pdf',    require('./routes/pdf'));

app.use(require('./middleware/errorHandler'));

// Local dev: start the server. Vercel uses the exported app as a handler.
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
