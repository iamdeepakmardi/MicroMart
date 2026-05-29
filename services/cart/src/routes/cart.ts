import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import { requireAuth, validateRequest, BadRequestError } from '@micromart/common';
import Redis from 'ioredis';

const router = express.Router();

// Initialize Redis client using the environment variable or default to localhost
const redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost'
});

router.get('/api/cart', requireAuth, async (req: Request, res: Response) => {
    const userId = req.currentUser!.id;
    const cartData = await redis.get(`cart:${userId}`);
    
    if (!cartData) {
        return res.send({ items: [] });
    }

    res.send(JSON.parse(cartData));
});

router.post(
    '/api/cart',
    requireAuth,
    [
        body('items').isArray().withMessage('Items must be an array'),
        body('items.*.productId').notEmpty().withMessage('Product ID is required'),
        body('items.*.name').notEmpty().withMessage('Product name is required'),
        body('items.*.price').isFloat({ gt: 0 }).withMessage('Price must be greater than 0'),
        body('items.*.quantity').isInt({ gt: 0 }).withMessage('Quantity must be greater than 0')
    ],
    validateRequest,
    async (req: Request, res: Response) => {
        const userId = req.currentUser!.id;
        const { items } = req.body;

        const cart = {
            userId,
            items
        };

        await redis.set(`cart:${userId}`, JSON.stringify(cart));

        res.status(200).send(cart);
    }
);

router.delete('/api/cart', requireAuth, async (req: Request, res: Response) => {
    const userId = req.currentUser!.id;
    await redis.del(`cart:${userId}`);

    res.status(204).send({});
});

export { router as cartRouter };
