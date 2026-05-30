import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

declare global {
    var signin: () => string[];
}

const store: { [key: string]: string } = {};

class MockRedis {
    async get(key: string) {
        return store[key] || null;
    }
    async set(key: string, value: string) {
        store[key] = value;
        return 'OK';
    }
    async setex(key: string, ttl: number, value: string) {
        store[key] = value;
        return 'OK';
    }
    async del(key: string) {
        delete store[key];
        return 1;
    }
}

jest.mock('ioredis', () => {
    return jest.fn().mockImplementation(() => {
        return new MockRedis();
    });
});

beforeAll(async () => {
    process.env.JWT_KEY = 'asdf';
});

beforeEach(async () => {
    for (const key in store) {
        delete store[key];
    }
});

global.signin = () => {
    const payload = {
        id: new mongoose.Types.ObjectId().toHexString(),
        email: 'test@test.com',
        username: 'testu'
    };

    const token = jwt.sign(payload, process.env.JWT_KEY!);

    return [token];
};
