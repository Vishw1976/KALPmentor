import request from 'supertest';
import app from '../../src/app.js';
import { ActivityLog } from '../../src/modules/activityLog/activityLog.model.js';
import { Notification } from '../../src/modules/notification/notification.model.js';

describe('End-to-End Procurement Lifecycle Integration Tests', () => {
  let adminToken, officerToken, managerToken, vendorToken1, vendorToken2;
  let adminUser, officerUser, managerUser, vendorUser1, vendorUser2;
  let vendorId1, vendorId2;
  let rfqId, quoteId1, quoteId2, approvalId, poId, invoiceId;

  beforeAll(async () => {
    // 1. Setup Admin
    const adminRes = await request(app).post('/api/v1/auth/signup').send({
      name: 'System Admin',
      email: 'admin_pipe@erp.local',
      password: 'Password@123',
      role: 'admin',
    });
    adminToken = adminRes.body.data.accessToken;
    adminUser = adminRes.body.data.user;

    // 2. Setup Procurement Officer
    const officerRes = await request(app).post('/api/v1/auth/signup').send({
      name: 'Procurement Officer',
      email: 'officer_pipe@erp.local',
      password: 'Password@123',
      role: 'procurement_officer',
    });
    officerToken = officerRes.body.data.accessToken;
    officerUser = officerRes.body.data.user;

    // 3. Setup Manager / Approver
    const managerRes = await request(app).post('/api/v1/auth/signup').send({
      name: 'Manager Approver',
      email: 'manager_pipe@erp.local',
      password: 'Password@123',
      role: 'manager',
    });
    managerToken = managerRes.body.data.accessToken;
    managerUser = managerRes.body.data.user;

    // 4. Setup Vendor 1
    const v1Res = await request(app).post('/api/v1/auth/signup').send({
      name: 'Alpha Supplier',
      email: 'alpha@supplier.com',
      password: 'Password@123',
      role: 'vendor',
      companyName: 'Alpha Supplies Pvt Ltd',
      category: ['Electronics'],
      gstNumber: '27AABCA1111A1Z1',
      contactPerson: 'Alpha Rep',
      phone: '9876543211',
      address: 'Alpha Complex',
    });
    vendorToken1 = v1Res.body.data.accessToken;
    vendorUser1 = v1Res.body.data.user;
    vendorId1 = v1Res.body.data.user.vendorProfileRef;

    // 5. Setup Vendor 2
    const v2Res = await request(app).post('/api/v1/auth/signup').send({
      name: 'Beta Supplier',
      email: 'beta@supplier.com',
      password: 'Password@123',
      role: 'vendor',
      companyName: 'Beta Components Ltd',
      category: ['Electronics'],
      gstNumber: '27AABCB2222B2Z2',
      contactPerson: 'Beta Rep',
      phone: '9876543212',
      address: 'Beta Complex',
    });
    vendorToken2 = v2Res.body.data.accessToken;
    vendorUser2 = v2Res.body.data.user;
    vendorId2 = v2Res.body.data.user.vendorProfileRef;

    // Admin approves both vendors
    await request(app)
      .patch(`/api/v1/vendors/${vendorId1}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });

    await request(app)
      .patch(`/api/v1/vendors/${vendorId2}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });
  });

  it('Step 1: Procurement Officer creates a draft RFQ', async () => {
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const res = await request(app)
      .post('/api/v1/rfqs')
      .set('Authorization', `Bearer ${officerToken}`)
      .send({
        title: 'Procurement of Server Racks',
        description: 'High grade datacenter racks and cooling units',
        items: [
          { name: '42U Server Rack', specification: 'Standard 19-inch width', quantity: 5, unit: 'Units' },
          { name: 'Rackmount PDU', specification: '32A single phase', quantity: 10, unit: 'Units' },
        ],
        deadline: futureDate,
        invitedVendorRefs: [vendorId1, vendorId2],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('draft');
    rfqId = res.body.data._id;
  });

  it('Step 2: Procurement Officer publishes RFQ and invites vendors', async () => {
    const res = await request(app)
      .post(`/api/v1/rfqs/${rfqId}/publish`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({ invitedVendorRefs: [vendorId1, vendorId2] });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('published');
  });

  it('Step 3: Vendor 1 and Vendor 2 submit their quotations', async () => {
    // Vendor 1 submits: total = (5 * 500) + (10 * 100) = 2500 + 1000 = 3500
    const res1 = await request(app)
      .post(`/api/v1/rfqs/${rfqId}/quotations`)
      .set('Authorization', `Bearer ${vendorToken1}`)
      .send({
        items: [
          { itemName: '42U Server Rack', unitPrice: 500, quantity: 5 },
          { itemName: 'Rackmount PDU', unitPrice: 100, quantity: 10 },
        ],
        deliveryTimelineDays: 14,
        notes: 'Delivery within 2 weeks',
      });

    expect(res1.status).toBe(201);
    expect(res1.body.data.totalAmount).toBe(3500);
    expect(res1.body.data.status).toBe('submitted');
    quoteId1 = res1.body.data._id;

    // Vendor 2 submits: total = (5 * 600) + (10 * 120) = 3000 + 1200 = 4200
    const res2 = await request(app)
      .post(`/api/v1/rfqs/${rfqId}/quotations`)
      .set('Authorization', `Bearer ${vendorToken2}`)
      .send({
        items: [
          { itemName: '42U Server Rack', unitPrice: 600, quantity: 5 },
          { itemName: 'Rackmount PDU', unitPrice: 120, quantity: 10 },
        ],
        deliveryTimelineDays: 10,
        notes: 'Express 10-day delivery',
      });

    expect(res2.status).toBe(201);
    expect(res2.body.data.totalAmount).toBe(4200);
    quoteId2 = res2.body.data._id;
  });

  it('Step 4: Vendor 1 revises quotation before deadline (increments version)', async () => {
    // Vendor 1 discounts: total = (5 * 450) + (10 * 90) = 2250 + 900 = 3150
    const res = await request(app)
      .patch(`/api/v1/quotations/${quoteId1}`)
      .set('Authorization', `Bearer ${vendorToken1}`)
      .send({
        items: [
          { itemName: '42U Server Rack', unitPrice: 450, quantity: 5 },
          { itemName: 'Rackmount PDU', unitPrice: 90, quantity: 10 },
        ],
        deliveryTimelineDays: 12,
        notes: 'Revised discounted proposal',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.totalAmount).toBe(3150);
    expect(res.body.data.version).toBe(2);
    expect(res.body.data.status).toBe('revised');
  });

  it('Step 5: Procurement Officer compares quotations side-by-side (lowest price identified)', async () => {
    const res = await request(app)
      .get(`/api/v1/rfqs/${rfqId}/quotations`)
      .set('Authorization', `Bearer ${officerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.quotations.length).toBe(2);
    expect(res.body.data.lowestTotal).toBe(3150);

    const winningQuote = res.body.data.quotations.find((q) => q._id === quoteId1);
    expect(winningQuote.isLowestPrice).toBe(true);
  });

  it('Step 6: Officer shortlists lowest quotation, triggering Manager Approval request', async () => {
    const res = await request(app)
      .post(`/api/v1/quotations/${quoteId1}/shortlist`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({
        justification: 'Selected as lowest price and compliant technical spec',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.quotation.status).toBe('shortlisted');
    expect(res.body.data.approval.status).toBe('pending');
    approvalId = res.body.data.approval._id;
  });

  it('Step 7: Manager approves request -> auto-generates Purchase Order', async () => {
    const res = await request(app)
      .patch(`/api/v1/approvals/${approvalId}/decision`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        decision: 'approved',
        remarks: 'Approved within budget limits',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.approval.status).toBe('approved');
    expect(res.body.data.purchaseOrder).toBeDefined();

    const po = res.body.data.purchaseOrder;
    expect(po.poNumber).toMatch(/^PO-\d{4}-\d{6}$/);
    expect(po.totalAmount).toBe(3150);
    expect(po.status).toBe('issued');
    poId = po._id;
  });

  it('Step 8: Generates and streams Purchase Order PDF', async () => {
    const res = await request(app)
      .get(`/api/v1/purchase-orders/${poId}/pdf`)
      .set('Authorization', `Bearer ${officerToken}`);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/pdf');
    expect(res.body).toBeInstanceOf(Buffer);
  });

  it('Step 9: Officer creates Invoice from Purchase Order with 18% GST calculation', async () => {
    const res = await request(app)
      .post('/api/v1/invoices')
      .set('Authorization', `Bearer ${officerToken}`)
      .send({
        poRef: poId,
        taxRate: 18,
      });

    expect(res.status).toBe(201);
    const inv = res.body.data;
    expect(inv.invoiceNumber).toMatch(/^INV-\d{4}-\d{6}$/);
    expect(inv.subtotal).toBe(3150);
    expect(inv.taxRate).toBe(18);
    // 18% of 3150 = 567
    expect(inv.taxAmount).toBe(567);
    expect(inv.grandTotal).toBe(3717);
    expect(inv.status).toBe('generated');
    invoiceId = inv._id;
  });

  it('Step 10: Downloads and emails Invoice PDF, then updates status to paid', async () => {
    // PDF download
    const pdfRes = await request(app)
      .get(`/api/v1/invoices/${invoiceId}/pdf`)
      .set('Authorization', `Bearer ${officerToken}`);

    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers['content-type']).toContain('application/pdf');

    // Email invoice to vendor
    const emailRes = await request(app)
      .post(`/api/v1/invoices/${invoiceId}/send-email`)
      .set('Authorization', `Bearer ${officerToken}`);

    expect(emailRes.status).toBe(200);
    expect(emailRes.body.data.invoice.status).toBe('sent');

    // Mark invoice as paid
    const paidRes = await request(app)
      .patch(`/api/v1/invoices/${invoiceId}/status`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({ status: 'paid' });

    expect(paidRes.status).toBe(200);
    expect(paidRes.body.data.status).toBe('paid');
  });

  it('Step 11: Audit trail & Notification log verification', async () => {
    const logs = await ActivityLog.find();
    expect(logs.length).toBeGreaterThan(5);

    const actions = logs.map((l) => l.action);
    expect(actions).toContain('RFQ_CREATED');
    expect(actions).toContain('QUOTATION_SUBMITTED');
    expect(actions).toContain('APPROVAL_APPROVED');
    expect(actions).toContain('PO_AUTO_GENERATED');
    expect(actions).toContain('INVOICE_GENERATED');

    const notifs = await Notification.find();
    expect(notifs.length).toBeGreaterThan(0);
  });
});
