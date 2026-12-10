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
app.get('/', (req, res) => {
  res.json({
    status:    'ok',
    service:   'InterviewMentor AI — Backend API',
    version:   require('./package.json').version,
    buildDate: BUILD_DATE,
    uptime:    `${Math.floor(process.uptime())}s`,
    env:       process.env.NODE_ENV || 'development',
  });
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
