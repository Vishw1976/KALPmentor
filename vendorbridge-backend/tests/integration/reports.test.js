import request from 'supertest';
import app from '../../src/app.js';

describe('Reports & Analytics Integration Tests', () => {
  let adminToken;

  beforeAll(async () => {
    const adminRes = await request(app).post('/api/v1/auth/signup').send({
      name: 'Admin Reports',
      email: 'admin_reports@erp.local',
      password: 'Password@123',
      role: 'admin',
    });
    adminToken = adminRes.body.data.accessToken;
  });

  it('retrieves vendor performance aggregation analytics', async () => {
    const res = await request(app)
      .get('/api/v1/reports/vendor-performance')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('retrieves spending summary and procurement KPIs', async () => {
    const res = await request(app)
      .get('/api/v1/reports/spending-summary')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.kpis).toBeDefined();
    expect(res.body.data.kpis.rfqCount).toBeDefined();
  });

  it('exports analytics to CSV file', async () => {
    const res = await request(app)
      .get('/api/v1/reports/export?type=vendor-performance')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('Company Name');
  });
});
