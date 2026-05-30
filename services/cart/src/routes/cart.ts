import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import { requireAuth, validateRequest, NotFoundError } from '@micromart/common';
import Redis from 'ioredis';

const router = express.Router();

const CART_TTL = 7 * 24 * 60 * 60; // 7 days in seconds

interface CartItem {
    productId: string;
    name: string;
    price: number;
    quantity: number;
}

interface Cart {
    userId: string;
    items: CartItem[];
}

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

        const cart: Cart = {
            userId,
            items
        };

        await redis.setex(`cart:${userId}`, CART_TTL, JSON.stringify(cart));

        res.status(200).send(cart);
    }
);

router.post(
    '/api/cart/items',
    requireAuth,
    [
        body('productId').notEmpty().withMessage('Product ID is required'),
        body('name').notEmpty().withMessage('Product name is required'),
        body('price').isFloat({ gt: 0 }).withMessage('Price must be greater than 0'),
        body('quantity').isInt({ gt: 0 }).withMessage('Quantity must be greater than 0')
    ],
    validateRequest,
    async (req: Request, res: Response) => {
        const userId = req.currentUser!.id;
        const { productId, name, price, quantity } = req.body;

        const cartKey = `cart:${userId}`;
        const cartData = await redis.get(cartKey);
        
        let cart: Cart;
        if (cartData) {
            cart = JSON.parse(cartData);
        } else {
            cart = { userId, items: [] };
        }

        const existingItem = cart.items.find(item => item.productId === productId);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.items.push({ productId, name, price, quantity });
        }

        await redis.setex(cartKey, CART_TTL, JSON.stringify(cart));

        res.status(200).send(cart);
    }
);

router.put(
    '/api/cart/items/:productId',
    requireAuth,
    [
        body('quantity').isInt({ gt: 0 }).withMessage('Quantity must be greater than 0')
    ],
    validateRequest,
    async (req: Request, res: Response) => {
        const userId = req.currentUser!.id;
        const { productId } = req.params;
        const { quantity } = req.body;

        const cartKey = `cart:${userId}`;
        const cartData = await redis.get(cartKey);
        
        if (!cartData) {
            throw new NotFoundError();
        }

        const cart: Cart = JSON.parse(cartData);
        const existingItem = cart.items.find(item => item.productId === productId);
        if (!existingItem) {
            throw new NotFoundError();
        }

        existingItem.quantity = quantity;

        await redis.setex(cartKey, CART_TTL, JSON.stringify(cart));

        res.status(200).send(cart);
    }
);

router.delete(
    '/api/cart/items/:productId',
    requireAuth,
    async (req: Request, res: Response) => {
        const userId = req.currentUser!.id;
        const { productId } = req.params;

        const cartKey = `cart:${userId}`;
        const cartData = await redis.get(cartKey);
        
        if (!cartData) {
            throw new NotFoundError();
        }

        const cart: Cart = JSON.parse(cartData);
        const initialLength = cart.items.length;
        cart.items = cart.items.filter(item => item.productId !== productId);

        if (cart.items.length === initialLength) {
            throw new NotFoundError();
        }

        await redis.setex(cartKey, CART_TTL, JSON.stringify(cart));

        res.status(200).send(cart);
    }
);

router.delete('/api/cart', requireAuth, async (req: Request, res: Response) => {
    const userId = req.currentUser!.id;
    await redis.del(`cart:${userId}`);

    res.status(204).send({});
});

export { router as cartRouter };
