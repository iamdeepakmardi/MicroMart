import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';

const app = express();

const AUTH_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3000';
const CATALOG_URL = process.env.CATALOG_SERVICE_URL || 'http://localhost:3001';
const ORDERS_URL = process.env.ORDERS_SERVICE_URL || 'http://localhost:3002';
const PAYMENTS_URL = process.env.PAYMENTS_SERVICE_URL || 'http://localhost:3003';
const CART_URL = process.env.CART_SERVICE_URL || 'http://localhost:3005';

// Configure proxy middleware for each service route
app.use(
    '/api/users',
    createProxyMiddleware({
        target: AUTH_URL,
        changeOrigin: true,
    })
);

app.use(
    '/api/products',
    createProxyMiddleware({
        target: CATALOG_URL,
        changeOrigin: true,
    })
);

app.use(
    '/api/catalog',
    createProxyMiddleware({
        target: CATALOG_URL,
        changeOrigin: true,
    })
);

app.use(
    '/api/orders',
    createProxyMiddleware({
        target: ORDERS_URL,
        changeOrigin: true,
    })
);

app.use(
    '/api/payments',
    createProxyMiddleware({
        target: PAYMENTS_URL,
        changeOrigin: true,
    })
);

app.use(
    '/api/cart',
    createProxyMiddleware({
        target: CART_URL,
        changeOrigin: true,
    })
);

app.get('/ping', (req, res) => {
    res.send('gateway pong');
});

export { app };
