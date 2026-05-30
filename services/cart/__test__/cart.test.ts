import request from 'supertest';
import { app } from '../src/app';

it('returns 401 if user is not logged in', async () => {
    await request(app)
        .get('/api/cart')
        .expect(401);
});

it('returns an empty cart for a new user', async () => {
    const response = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${global.signin()[0]}`)
        .expect(200);

    expect(response.body.items).toEqual([]);
});

it('adds items to the cart and retrieves them', async () => {
    const token = global.signin()[0];
    const items = [
        {
            productId: '507f1f77bcf86cd799439011',
            name: 'Test Product',
            price: 15.99,
            quantity: 2
        }
    ];

    await request(app)
        .post('/api/cart')
        .set('Authorization', `Bearer ${token}`)
        .send({ items })
        .expect(200);

    const response = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

    expect(response.body.items.length).toEqual(1);
    expect(response.body.items[0].name).toEqual('Test Product');
});

it('returns 400 for invalid items body', async () => {
    await request(app)
        .post('/api/cart')
        .set('Authorization', `Bearer ${global.signin()[0]}`)
        .send({
            items: [
                {
                    productId: '',
                    name: 'Test Product',
                    price: -10,
                    quantity: 0
                }
            ]
        })
        .expect(400);
});

it('deletes/clears the cart', async () => {
    const token = global.signin()[0];
    const items = [
        {
            productId: '507f1f77bcf86cd799439011',
            name: 'Test Product',
            price: 15.99,
            quantity: 2
        }
    ];

    await request(app)
        .post('/api/cart')
        .set('Authorization', `Bearer ${token}`)
        .send({ items })
        .expect(200);

    await request(app)
        .delete('/api/cart')
        .set('Authorization', `Bearer ${token}`)
        .expect(204);

    const response = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

    expect(response.body.items).toEqual([]);
});

describe('POST /api/cart/items', () => {
    it('adds a new item to the cart', async () => {
        const token = global.signin()[0];
        const response = await request(app)
            .post('/api/cart/items')
            .set('Authorization', `Bearer ${token}`)
            .send({
                productId: '507f1f77bcf86cd799439011',
                name: 'Test Product',
                price: 15.99,
                quantity: 2
            })
            .expect(200);

        expect(response.body.items.length).toEqual(1);
        expect(response.body.items[0].productId).toEqual('507f1f77bcf86cd799439011');
        expect(response.body.items[0].quantity).toEqual(2);
    });

    it('increments quantity of an existing item in the cart', async () => {
        const token = global.signin()[0];
        
        // Add once
        await request(app)
            .post('/api/cart/items')
            .set('Authorization', `Bearer ${token}`)
            .send({
                productId: '507f1f77bcf86cd799439011',
                name: 'Test Product',
                price: 15.99,
                quantity: 2
            })
            .expect(200);

        // Add again (increment)
        const response = await request(app)
            .post('/api/cart/items')
            .set('Authorization', `Bearer ${token}`)
            .send({
                productId: '507f1f77bcf86cd799439011',
                name: 'Test Product',
                price: 15.99,
                quantity: 3
            })
            .expect(200);

        expect(response.body.items.length).toEqual(1);
        expect(response.body.items[0].quantity).toEqual(5);
    });

    it('returns 400 for invalid item inputs', async () => {
        await request(app)
            .post('/api/cart/items')
            .set('Authorization', `Bearer ${global.signin()[0]}`)
            .send({
                productId: '',
                name: '',
                price: -5,
                quantity: 0
            })
            .expect(400);
    });
});

describe('PUT /api/cart/items/:productId', () => {
    it('updates the quantity of an existing item', async () => {
        const token = global.signin()[0];
        
        await request(app)
            .post('/api/cart/items')
            .set('Authorization', `Bearer ${token}`)
            .send({
                productId: '507f1f77bcf86cd799439011',
                name: 'Test Product',
                price: 15.99,
                quantity: 2
            })
            .expect(200);

        const response = await request(app)
            .put('/api/cart/items/507f1f77bcf86cd799439011')
            .set('Authorization', `Bearer ${token}`)
            .send({ quantity: 10 })
            .expect(200);

        expect(response.body.items[0].quantity).toEqual(10);
    });

    it('returns 404 if cart or item does not exist', async () => {
        const token = global.signin()[0];
        await request(app)
            .put('/api/cart/items/507f1f77bcf86cd799439011')
            .set('Authorization', `Bearer ${token}`)
            .send({ quantity: 10 })
            .expect(404);
    });
});

describe('DELETE /api/cart/items/:productId', () => {
    it('removes an item from the cart', async () => {
        const token = global.signin()[0];
        
        await request(app)
            .post('/api/cart/items')
            .set('Authorization', `Bearer ${token}`)
            .send({
                productId: '507f1f77bcf86cd799439011',
                name: 'Test Product',
                price: 15.99,
                quantity: 2
            })
            .expect(200);

        const response = await request(app)
            .delete('/api/cart/items/507f1f77bcf86cd799439011')
            .set('Authorization', `Bearer ${token}`)
            .expect(200);

        expect(response.body.items.length).toEqual(0);
    });

    it('returns 404 if cart or item does not exist for deletion', async () => {
        const token = global.signin()[0];
        await request(app)
            .delete('/api/cart/items/507f1f77bcf86cd799439011')
            .set('Authorization', `Bearer ${token}`)
            .expect(404);
    });
});
