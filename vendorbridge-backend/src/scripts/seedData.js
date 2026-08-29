import bcrypt from 'bcryptjs';
import { User } from '../modules/users/user.model.js';
import { Vendor } from '../modules/vendors/vendor.model.js';
import { RFQ } from '../modules/rfq/rfq.model.js';
import { Quotation } from '../modules/quotation/quotation.model.js';
import { Approval } from '../modules/approval/approval.model.js';
import { PurchaseOrder } from '../modules/purchaseOrder/purchaseOrder.model.js';
import { Invoice } from '../modules/invoice/invoice.model.js';
import { ActivityLog } from '../modules/activityLog/activityLog.model.js';
import { Notification } from '../modules/notification/notification.model.js';
import { generateSequenceNumber } from '../utils/generateSequenceNumber.js';
import { logger } from '../utils/logger.js';

export const seedRichDemoData = async () => {
  logger.info('🚀 Seeding rich enterprise ERP data across all procurement pipeline stages...');

  // Clear existing collections
  await Promise.all([
    User.deleteMany({}),
    Vendor.deleteMany({}),
    RFQ.deleteMany({}),
    Quotation.deleteMany({}),
    Approval.deleteMany({}),
    PurchaseOrder.deleteMany({}),
    Invoice.deleteMany({}),
    ActivityLog.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash('Password@123', 10);

  // 1. Core Users
  const admin = await User.create({
    name: 'Administrator (Marc Demo)',
    email: 'admin@vendorbridge.local',
    passwordHash,
    role: 'admin',
    isActive: true,
  });

  const officer = await User.create({
    name: 'Priya Sharma (Buyer)',
    email: 'officer@vendorbridge.local',
    passwordHash,
    role: 'procurement_officer',
    isActive: true,
  });

  const manager = await User.create({
    name: 'Rajesh Verma (Approver)',
    email: 'manager@vendorbridge.local',
    passwordHash,
    role: 'manager',
    isActive: true,
  });

  // 2. Vendors
  // Vendor 1: Apex Supplies
  const vUser1 = await User.create({
    name: 'Amit Patel',
    email: 'sales@apexsupplies.com',
    passwordHash,
    role: 'vendor',
    isActive: true,
  });
  const vendor1 = await Vendor.create({
    userRef: vUser1._id,
    companyName: 'Apex Industrial Supplies Pvt Ltd',
    category: ['Hardware', 'Machinery', 'Electrical'],
    gstNumber: '27AABCA1234F1Z5',
    contactPerson: 'Amit Patel',
    phone: '+91 9876543210',
    email: 'sales@apexsupplies.com',
    address: 'Plot 42, MIDC Industrial Area, Pune, Maharashtra 411018',
    status: 'approved',
    rating: 4.9,
  });
  vUser1.vendorProfileRef = vendor1._id;
  await vUser1.save();

  // Vendor 2: Nexus Tech
  const vUser2 = await User.create({
    name: 'Neha Kulkarni',
    email: 'contact@nexustech.com',
    passwordHash,
    role: 'vendor',
    isActive: true,
  });
  const vendor2 = await Vendor.create({
    userRef: vUser2._id,
    companyName: 'Nexus Tech Solutions LLP',
    category: ['IT Equipment', 'Electronics', 'Peripherals'],
    gstNumber: '29ABCDE5678G2Z3',
    contactPerson: 'Neha Kulkarni',
    phone: '+91 9123456780',
    email: 'contact@nexustech.com',
    address: '7th Floor, Silicon Valley Towers, Bengaluru, Karnataka 560100',
    status: 'approved',
    rating: 4.7,
  });
  vUser2.vendorProfileRef = vendor2._id;
  await vUser2.save();

  // Vendor 3: Horizon Materials
  const vUser3 = await User.create({
    name: 'Vikram Mehta',
    email: 'orders@horizonmaterials.com',
    passwordHash,
    role: 'vendor',
    isActive: true,
  });
  const vendor3 = await Vendor.create({
    userRef: vUser3._id,
    companyName: 'Horizon Heavy Materials Co.',
    category: ['Construction', 'Hardware', 'Safety'],
    gstNumber: '24AAACH9876P1Z2',
    contactPerson: 'Vikram Mehta',
    phone: '+91 9898989898',
    email: 'orders@horizonmaterials.com',
    address: 'Sector 18, GIDC Estate, Ahmedabad, Gujarat 380015',
    status: 'approved',
    rating: 4.5,
  });
  vUser3.vendorProfileRef = vendor3._id;
  await vUser3.save();

  // Vendor 4: Zen Steel (Pending approval)
  const vUser4 = await User.create({
    name: 'Suresh Raina',
    email: 'sales@zensteel.com',
    passwordHash,
    role: 'vendor',
    isActive: true,
  });
  const vendor4 = await Vendor.create({
    userRef: vUser4._id,
    companyName: 'Zen Steel & Alloys Corp',
    category: ['Metals', 'Raw Materials'],
    gstNumber: '33AABCS4455H1Z9',
    contactPerson: 'Suresh Raina',
    phone: '+91 9777777777',
    email: 'sales@zensteel.com',
    address: 'Ambattur Industrial Estate, Chennai, Tamil Nadu 600058',
    status: 'pending', // Pending admin review
    rating: 5.0,
  });
  vUser4.vendorProfileRef = vendor4._id;
  await vUser4.save();

  // 3. RFQs Across Different Pipeline Stages
  // -------------------------------------------------------------
  // RFQ 1: Open for Bidding (Published)
  const future7Days = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const rfq1 = await RFQ.create({
    title: 'RFQ-2026-001: Datacenter Server Racks & High-Power PDUs',
    description: 'High-density 42U server cabinets with zero-U metered power distribution units and cable organizers.',
    items: [
      { name: '42U Standard Server Rack (19")', specification: 'Cold rolled steel, 1200kg load rating', quantity: 6, unit: 'Units' },
      { name: '32A 1-Phase Metered PDU', specification: 'Zero-U vertical mount, IEC 60309 input', quantity: 12, unit: 'Units' },
      { name: 'Brush Cable Management Panel', specification: '1U 19-inch rack mount', quantity: 24, unit: 'Units' },
    ],
    deadline: future7Days,
    status: 'published',
    createdByRef: officer._id,
    invitedVendorRefs: [vendor1._id, vendor2._id],
  });

  // Apex submitted Quote for RFQ 1: (6*520) + (12*110) + (24*15) = 3120 + 1320 + 360 = 4800
  const quote1_v1 = await Quotation.create({
    rfqRef: rfq1._id,
    vendorRef: vendor1._id,
    items: [
      { itemName: '42U Standard Server Rack (19")', unitPrice: 520, quantity: 6, lineTotal: 3120 },
      { itemName: '32A 1-Phase Metered PDU', unitPrice: 110, quantity: 12, lineTotal: 1320 },
      { itemName: 'Brush Cable Management Panel', unitPrice: 15, quantity: 24, lineTotal: 360 },
    ],
    totalAmount: 4800,
    deliveryTimelineDays: 10,
    notes: 'Ex-stock available with 3-year replacement warranty.',
    status: 'submitted',
    version: 1,
  });

  // Nexus submitted Quote for RFQ 1: (6*550) + (12*105) + (24*18) = 3300 + 1260 + 432 = 4992
  const quote1_v2 = await Quotation.create({
    rfqRef: rfq1._id,
    vendorRef: vendor2._id,
    items: [
      { itemName: '42U Standard Server Rack (19")', unitPrice: 550, quantity: 6, lineTotal: 3300 },
      { itemName: '32A 1-Phase Metered PDU', unitPrice: 105, quantity: 12, lineTotal: 1260 },
      { itemName: 'Brush Cable Management Panel', unitPrice: 18, quantity: 24, lineTotal: 432 },
    ],
    totalAmount: 4992,
    deliveryTimelineDays: 7,
    notes: 'Express dispatch within 1 week.',
    status: 'submitted',
    version: 1,
  });

  // -------------------------------------------------------------
  // RFQ 2: Shortlisted -> PENDING MANAGER APPROVAL (In "To Approve" Queue)
  const rfq2 = await RFQ.create({
    title: 'RFQ-2026-002: Industrial Cable Trays & High-Voltage Connectors',
    description: 'Hot-dip galvanized perforated cable trays with structural support brackets for plant expansion.',
    items: [
      { name: 'Galvanized Cable Tray 300mm x 50mm', specification: '2.0mm thickness, 3m lengths', quantity: 50, unit: 'Lengths' },
      { name: 'Heavy Duty Cantilever Brackets', specification: 'Hot-dip galvanized, 350mm arm', quantity: 100, unit: 'Units' },
    ],
    deadline: future7Days,
    status: 'published',
    createdByRef: officer._id,
    invitedVendorRefs: [vendor1._id, vendor3._id],
  });

  // Quote 2: Apex (shortlisted): (50*45) + (100*12) = 2250 + 1200 = 3450
  const quote2_shortlisted = await Quotation.create({
    rfqRef: rfq2._id,
    vendorRef: vendor1._id,
    items: [
      { itemName: 'Galvanized Cable Tray 300mm x 50mm', unitPrice: 45, quantity: 50, lineTotal: 2250 },
      { itemName: 'Heavy Duty Cantilever Brackets', unitPrice: 12, quantity: 100, lineTotal: 1200 },
    ],
    totalAmount: 3450,
    deliveryTimelineDays: 14,
    notes: 'Shortlisted best price offer.',
    status: 'shortlisted',
    version: 1,
  });

  // Approval Pending for RFQ 2
  const approval2 = await Approval.create({
    rfqRef: rfq2._id,
    quotationRef: quote2_shortlisted._id,
    requestedByRef: officer._id,
    approverRef: manager._id,
    justification: 'Apex Supplies evaluated as lowest bid with compliant ISO grade steel.',
    status: 'pending',
  });

  // -------------------------------------------------------------
  // RFQ 3: Approved & Purchase Order Issued & Invoice Sent
  const rfq3 = await RFQ.create({
    title: 'RFQ-2026-003: Precision HVAC Cooling Units for Server Hall',
    description: '30kW downflow precision air conditioning units with electronic expansion valves.',
    items: [
      { name: '30kW Precision Downflow PAC Unit', specification: 'R410A refrigerant, EC fans, dual circuit', quantity: 2, unit: 'Units' },
    ],
    deadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // Past
    status: 'closed',
    createdByRef: officer._id,
    invitedVendorRefs: [vendor2._id],
  });

  const quote3 = await Quotation.create({
    rfqRef: rfq3._id,
    vendorRef: vendor2._id,
    items: [
      { itemName: '30kW Precision Downflow PAC Unit', unitPrice: 7500, quantity: 2, lineTotal: 15000 },
    ],
    totalAmount: 15000,
    deliveryTimelineDays: 21,
    notes: 'Includes onsite commissioning.',
    status: 'shortlisted',
    version: 1,
  });

  const approval3 = await Approval.create({
    rfqRef: rfq3._id,
    quotationRef: quote3._id,
    requestedByRef: officer._id,
    approverRef: manager._id,
    justification: 'Approved within datacenter capital budget.',
    status: 'approved',
    remarks: 'Approved. Proceed with PO issue and dispatch.',
    decidedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  });

  const poNumber3 = await generateSequenceNumber('PO');
  const po3 = await PurchaseOrder.create({
    poNumber: poNumber3,
    rfqRef: rfq3._id,
    quotationRef: quote3._id,
    vendorRef: vendor2._id,
    items: [
      { itemName: '30kW Precision Downflow PAC Unit', unitPrice: 7500, quantity: 2, lineTotal: 15000 },
    ],
    totalAmount: 15000,
    status: 'acknowledged',
    issuedByRef: officer._id,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  });

  const invNumber3 = await generateSequenceNumber('INV');
  const subtotal3 = 15000;
  const tax3 = (subtotal3 * 18) / 100; // 2700
  const inv3 = await Invoice.create({
    invoiceNumber: invNumber3,
    poRef: po3._id,
    vendorRef: vendor2._id,
    items: [
      { itemName: '30kW Precision Downflow PAC Unit', unitPrice: 7500, quantity: 2, lineTotal: 15000 },
    ],
    subtotal: subtotal3,
    taxRate: 18,
    taxAmount: tax3,
    grandTotal: subtotal3 + tax3,
    status: 'sent',
    sentAt: new Date(),
  });

  // -------------------------------------------------------------
  // RFQ 4: Fully Completed & Paid
  const rfq4 = await RFQ.create({
    title: 'RFQ-2026-004: Industrial Safety Helmets, Boots & Harnesses',
    description: 'PPE equipment for 150 factory floor workers.',
    items: [
      { name: 'EN397 Safety Helmets', specification: 'ABS shell with chin strap', quantity: 150, unit: 'Units' },
      { name: 'S3 Steel Toe Safety Boots', specification: 'Oil and slip resistant sole', quantity: 150, unit: 'Pairs' },
    ],
    deadline: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    status: 'closed',
    createdByRef: officer._id,
    invitedVendorRefs: [vendor3._id],
  });

  const quote4 = await Quotation.create({
    rfqRef: rfq4._id,
    vendorRef: vendor3._id,
    items: [
      { itemName: 'EN397 Safety Helmets', unitPrice: 12, quantity: 150, lineTotal: 1800 },
      { itemName: 'S3 Steel Toe Safety Boots', unitPrice: 38, quantity: 150, lineTotal: 5700 },
    ],
    totalAmount: 7500,
    deliveryTimelineDays: 5,
    status: 'shortlisted',
    version: 1,
  });

  const approval4 = await Approval.create({
    rfqRef: rfq4._id,
    quotationRef: quote4._id,
    requestedByRef: officer._id,
    approverRef: manager._id,
    status: 'approved',
    remarks: 'Approved quarterly safety gear renewal.',
    decidedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
  });

  const poNumber4 = await generateSequenceNumber('PO');
  const po4 = await PurchaseOrder.create({
    poNumber: poNumber4,
    rfqRef: rfq4._id,
    quotationRef: quote4._id,
    vendorRef: vendor3._id,
    items: [
      { itemName: 'EN397 Safety Helmets', unitPrice: 12, quantity: 150, lineTotal: 1800 },
      { itemName: 'S3 Steel Toe Safety Boots', unitPrice: 38, quantity: 150, lineTotal: 5700 },
    ],
    totalAmount: 7500,
    status: 'completed',
    issuedByRef: officer._id,
  });

  const invNumber4 = await generateSequenceNumber('INV');
  const subtotal4 = 7500;
  const tax4 = (subtotal4 * 18) / 100;
  const inv4 = await Invoice.create({
    invoiceNumber: invNumber4,
    poRef: po4._id,
    vendorRef: vendor3._id,
    items: [
      { itemName: 'EN397 Safety Helmets', unitPrice: 12, quantity: 150, lineTotal: 1800 },
      { itemName: 'S3 Steel Toe Safety Boots', unitPrice: 38, quantity: 150, lineTotal: 5700 },
    ],
    subtotal: subtotal4,
    taxRate: 18,
    taxAmount: tax4,
    grandTotal: subtotal4 + tax4,
    status: 'paid',
    paidAt: new Date(),
  });

  // -------------------------------------------------------------
  // RFQ 5: Draft
  const rfq5 = await RFQ.create({
    title: 'RFQ-2026-005: Ergonomic Mesh Office Chairs & Height Adjustable Desks',
    description: 'Workstation upgrade for 2nd floor engineering wing.',
    items: [
      { name: 'Ergonomic Mesh Task Chair', specification: '3D armrests, lumbar support', quantity: 40, unit: 'Units' },
      { name: 'Dual Motor Standing Desk (140x70cm)', specification: 'Memory preset handset, anti-collision', quantity: 40, unit: 'Units' },
    ],
    deadline: future7Days,
    status: 'draft',
    createdByRef: officer._id,
    invitedVendorRefs: [vendor1._id],
  });

  // 4. Activity Logs & In-App Notifications
  await ActivityLog.create([
    { entityType: 'RFQ', entityId: rfq1._id, action: 'RFQ_PUBLISHED', performedByRef: officer._id, timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
    { entityType: 'Quotation', entityId: quote1_v1._id, action: 'QUOTATION_SUBMITTED', performedByRef: vUser1._id, timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
    { entityType: 'Quotation', entityId: quote1_v2._id, action: 'QUOTATION_SUBMITTED', performedByRef: vUser2._id, timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
    { entityType: 'Approval', entityId: approval2._id, action: 'APPROVAL_REQUESTED', performedByRef: officer._id, timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
    { entityType: 'PurchaseOrder', entityId: po3._id, action: 'PO_AUTO_GENERATED', performedByRef: manager._id, timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    { entityType: 'Invoice', entityId: inv3._id, action: 'INVOICE_SENT_EMAIL', performedByRef: officer._id, timestamp: new Date() },
    { entityType: 'Invoice', entityId: inv4._id, action: 'INVOICE_STATUS_PAID', performedByRef: officer._id, timestamp: new Date() },
  ]);

  await Notification.create([
    { userRef: manager._id, type: 'APPROVAL_REQUESTED', message: 'New approval request for Cable Trays ($3,450.00)', isRead: false },
    { userRef: officer._id, type: 'QUOTATION_SUBMITTED', message: 'Nexus Tech submitted a proposal for Datacenter Racks', isRead: false },
    { userRef: vUser1._id, type: 'RFQ_INVITATION', message: 'You have been invited to quote for Server Racks RFQ', isRead: true },
    { userRef: vUser2._id, type: 'PO_ISSUED', message: 'Purchase Order generated for Precision Cooling Units ($15,000.00)', isRead: false },
  ]);

  logger.info('🎉 Rich demo data seeded successfully!');
  return { success: true };
};
