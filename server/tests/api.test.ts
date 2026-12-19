import request from 'supertest';
import { createApp } from '../src/app.js';
import { signAuthToken, verifyAuthToken } from '../src/utils/auth.js';

const app = createApp();

describe('DevConnect API Core & Security', () => {
  it('GET /api/health returns consistent ApiResponse envelope', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.service).toBe('devconnect-api');
    expect(res.body.message).toBe('DevConnect API is healthy');
  });

  it('returns 404 in standard ApiResponse format for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      data: null,
      message: 'Route not found: GET /api/does-not-exist',
    });
  });

  it('rejects invalid registration payloads via Zod validation', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      username: 'Invalid User!',
      email: 'not-an-email',
      password: '123',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.data).toBeNull();
  });

  it('enforces authentication across protected endpoints', async () => {
    const endpoints: Array<{ method: 'get' | 'post' | 'patch'; path: string }> = [
      { method: 'get', path: '/api/auth/me' },
      { method: 'patch', path: '/api/users/me' },
      { method: 'post', path: '/api/projects' },
      { method: 'post', path: '/api/blogs' },
      { method: 'get', path: '/api/connections' },
      { method: 'post', path: '/api/connections/request/user123' },
      { method: 'post', path: '/api/skills/skill123/endorse' },
      { method: 'get', path: '/api/notifications' },
      { method: 'get', path: '/api/dashboard' },
    ];

    for (const ep of endpoints) {
      const res = await request(app)[ep.method](ep.path);
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    }
  });

  it('signs and verifies JWT auth tokens cleanly', () => {
    const token = signAuthToken('user_test_123');
    const decoded = verifyAuthToken(token);
    expect(decoded.userId).toBe('user_test_123');
  });
});
