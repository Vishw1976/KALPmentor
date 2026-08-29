import request from 'supertest';
import app from '../../src/app.js';

describe('Vendor Management Integration Tests', () => {
  let adminToken;
  let vendorToken;
  let vendorId;

  beforeAll(async () => {
    // Register Admin
    const adminRes = await request(app).post('/api/v1/auth/signup').send({
      name: 'Admin User',
      email: 'admin_test_vendors@vendorbridge.local',
      password: 'Password@123',
      role: 'admin',
    });
    adminToken = adminRes.body.data.accessToken;

    // Register Vendor
    const vendorRes = await request(app).post('/api/v1/auth/signup').send({
      name: 'Acme Vendor',
      email: 'acme_vendors@vendor.com',
      password: 'Password@123',
      role: 'vendor',
      companyName: 'Acme Supplies',
      category: ['Construction', 'Hardware'],
      gstNumber: '27AABCA1234F1Z5',
      contactPerson: 'Bob Builder',
      phone: '9876543210',
      address: 'Industrial Zone 1',
    });
    vendorToken = vendorRes.body.data.accessToken;
    vendorId = vendorRes.body.data.user.vendorProfileRef;
  });

  it('allows Admin to approve a pending vendor', async () => {
    const res = await request(app)
      .patch(`/api/v1/vendors/${vendorId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('approved');
  });

  it('rejects non-admin from updating vendor status with 403', async () => {
    const res = await request(app)
      .patch(`/api/v1/vendors/${vendorId}/status`)
      .set('Authorization', `Bearer ${vendorToken}`)
      .send({ status: 'approved' });

    expect(res.status).toBe(403);
  });

  it('allows vendor to update their own company profile', async () => {
    const res = await request(app)
      .patch(`/api/v1/vendors/${vendorId}`)
      .set('Authorization', `Bearer ${vendorToken}`)
      .send({
        companyName: 'Acme Super Supplies',
        phone: '9988776655',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.companyName).toBe('Acme Super Supplies');
    expect(res.body.data.phone).toBe('9988776655');
  });
});
