
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import healthRoutes from './routes/health.routes.js';
import diseaseRoutes from './routes/disease.routes.js';
import authRoutes from './routes/auth.routes.js';
import sellerRoutes from './routes/seller.routes.js';
import productRoutes from './routes/product.routes.js';
import cartRoutes from './routes/cart.routes.js';
import orderRoutes from './routes/order.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import reviewRoutes from './routes/review.routes.js';
import shopRoutes from './routes/shop.routes.js';
import buyerRoutes from './routes/buyer.routes.js';
import addressRoutes from './routes/address.routes.js';
import adminRoutes from './routes/admin.routes.js';
import supportRoutes from './routes/support.routes.js';
import farmRoutes from './routes/farm.routes.js';
import faceRoutes from './routes/face.routes.js';
import fieldRoutes from './routes/field.routes.js';
import profileRoutes from './routes/profile.routes.js';

import {
  errorHandler,
  notFoundHandler
} from './middleware/errorHandler.js';


dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
const allowedOrigin =
  process.env.CLIENT_URL || 'http://localhost:5173';
const productionOrigin = 'https://agrisphere-acri.onrender.com';

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (origin === allowedOrigin || origin === productionOrigin) {
      return callback(null, true);
    }
    if (
      process.env.NODE_ENV !== 'production' &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
    ) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request Logger
app.use((req, res, next) => {
  console.log(
    `[REQUEST] ${new Date().toISOString()} | ${req.method} ${req.url}`
  );
  next();
});

// API Routes
app.use('/api/v1', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/marketplace/sellers', sellerRoutes);
app.use('/api/v1/marketplace/products', productRoutes);
app.use('/api/v1/marketplace/cart', cartRoutes);
app.use('/api/v1/marketplace/orders', orderRoutes);
app.use('/api/v1/marketplace/payments', paymentRoutes);
app.use('/api/v1/marketplace/reviews', reviewRoutes);
app.use('/api/v1/marketplace/shops', shopRoutes);
app.use('/api/v1/marketplace/buyers', buyerRoutes);
app.use('/api/v1/marketplace/addresses', addressRoutes);
app.use('/api/v1/marketplace/admin', adminRoutes);
app.use('/api/v1/diseases', diseaseRoutes);
app.use('/api/v1/support', supportRoutes);
app.use('/api/v1/farms', farmRoutes);
app.use('/api/v1/face', faceRoutes);
app.use('/api/v1/fields', fieldRoutes);
app.use('/api/v1/profile', profileRoutes);

// Serve React frontend
const clientDistPath = path.resolve(
  __dirname,
  '../../client/dist'
);

app.use(express.static(clientDistPath));

// React Router fallback: supports refreshing frontend pages
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return next();
  }

  res.sendFile(
    path.join(clientDistPath, 'index.html'),
    (err) => {
      if (err) next(err);
    }
  );
});

// API 404 and Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
