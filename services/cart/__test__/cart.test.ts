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
