import request from 'supertest';
import app from '../../src/app.js';
import { User } from '../../src/modules/users/user.model.js';
import { Vendor } from '../../src/modules/vendors/vendor.model.js';

describe('Auth & RBAC Integration Tests', () => {
  it('registers a new vendor user and creates a pending vendor profile', async () => {
    const res = await request(app)
      .post('/api/v1/auth/signup')
      .send({
        name: 'John Vendor',
        email: 'john@vendorcorp.com',
        password: 'Password@123',
        role: 'vendor',
        companyName: 'VendorCorp Ltd',
        category: ['Hardware'],
        gstNumber: '27AAAAA0000A1Z5',
        contactPerson: 'John Vendor',
        phone: '+91 9999999999',
        address: '123 Industrial Estate',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('john@vendorcorp.com');
    expect(res.body.data.accessToken).toBeDefined();

    // Verify vendor in DB is pending
    const vendor = await Vendor.findById(res.body.data.user.vendorProfileRef);
    expect(vendor).toBeDefined();
    expect(vendor.status).toBe('pending');
  });

  it('rejects duplicate email registrations with 409', async () => {
    await request(app)
      .post('/api/v1/auth/signup')
      .send({
        name: 'Existing User',
        email: 'duplicate@test.com',
        password: 'Password@123',
      });

    const res = await request(app)
      .post('/api/v1/auth/signup')
      .send({
        name: 'Duplicate Attempt',
        email: 'duplicate@test.com',
        password: 'Password@123',
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('logs in user and issues JWT access and refresh token', async () => {
    await request(app)
      .post('/api/v1/auth/signup')
      .send({
        name: 'Alice Admin',
        email: 'alice@admin.com',
        password: 'Password@123',
        role: 'admin',
      });

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'alice@admin.com',
        password: 'Password@123',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();

    // Retrieve /auth/me
    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${res.body.data.accessToken}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.data.email).toBe('alice@admin.com');
    expect(meRes.body.data.role).toBe('admin');
  });

  it('locks account after 5 consecutive failed login attempts', async () => {
    await request(app)
      .post('/api/v1/auth/signup')
      .send({
        name: 'Target Account',
        email: 'target@test.com',
        password: 'CorrectPassword123',
      });

    for (let i = 0; i < 4; i++) {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'target@test.com', password: 'WrongPassword' });
      expect(res.status).toBe(401);
    }

    // 5th failed attempt triggers lock
    const fifthRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'target@test.com', password: 'WrongPassword' });
    expect(fifthRes.status).toBe(403);
    expect(fifthRes.body.message).toContain('Account locked');
  });

  it('enforces RBAC: non-admin cannot access GET /api/v1/users', async () => {
    const signupRes = await request(app)
      .post('/api/v1/auth/signup')
      .send({
        name: 'Regular Vendor',
        email: 'vendor123@test.com',
        password: 'Password@123',
        role: 'vendor',
      });

    const token = signupRes.body.data.accessToken;

    const res = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });
});
