import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import learnerRoutes from './routes/learner.js';
import assessmentRoutes from './routes/assessments.js';

const app = express();
const PORT = process.env.PORT || 10000;
const allowedOrigins = new Set([
  'https://clearwords-versions.vercel.app',
  'https://clearwords-updates.vercel.app',
  'https://clearwords.com.ng',
  'https://www.clearwords.com.ng',
  'http://localhost:3000',
  'http://localhost:5173'
]);
for (const origin of String(process.env.CORS_ORIGIN || '').split(',').map(x => x.trim()).filter(Boolean)) {
  allowedOrigins.add(origin);
}

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by Stage 2 CORS'));
  },
  methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Profile-Id'],
  maxAge: 86400
}));
app.use(express.json({ limit: '1mb' }));

app.get('/', (_req, res) => res.json({
  service: 'clearwords-stage2-api',
  status: mongoose.connection.readyState === 1 ? 'healthy' : 'degraded',
  stage: 'preview'
}));
app.get('/health', (_req, res) => res.status(200).json({
  service: 'clearwords-stage2-api',
  status: mongoose.connection.readyState === 1 ? 'healthy' : 'degraded',
  databaseConnected: mongoose.connection.readyState === 1,
  authConfigured: Boolean(process.env.JWT_SECRET),
  stage: 'preview'
}));

app.use('/api/learner', learnerRoutes);
app.use('/api/assessments', assessmentRoutes);

app.use((err, _req, res, _next) => {
  console.error('Stage 2 API error:', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Stage 2 MongoDB connected'))
    .catch(error => {
      console.error('Stage 2 MongoDB connection failed:', error.message);
      process.exit(1);
    });
} else {
  console.warn('MONGODB_URI is not configured; database routes will not be available.');
}

app.listen(PORT, () => console.log('ClearWords Stage 2 API listening on', PORT));
