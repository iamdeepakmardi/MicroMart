import request from 'supertest';
import { app } from '../src/app';

it('clears the cookie after signing out', async () => {
    // Signup first
    await request(app)
        .post('/api/users/signup')
        .send({
            email: 'test@test.com',
            password: 'password',
            username: 'testu'
        })
        .expect(201);

    // Signout and check headers
    const response = await request(app)
        .post('/api/users/signout')
        .send({})
        .expect(200);

    // Express cookieSession sets express:sess=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; httponly when clearing session
    expect(response.get('Set-Cookie')).toBeDefined();
});
