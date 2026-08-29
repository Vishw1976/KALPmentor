import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { User } from '../modules/users/user.model.js';
import { Vendor } from '../modules/vendors/vendor.model.js';
import { RFQ } from '../modules/rfq/rfq.model.js';
import { Quotation } from '../modules/quotation/quotation.model.js';
import { Approval } from '../modules/approval/approval.model.js';
import { PurchaseOrder } from '../modules/purchaseOrder/purchaseOrder.model.js';
import { Invoice } from '../modules/invoice/invoice.model.js';
import { logger } from '../utils/logger.js';

const seedDatabase = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);
    logger.info('Connected to MongoDB for database seeding...');

    // Clear existing collections
    await Promise.all([
      User.deleteMany({}),
      Vendor.deleteMany({}),
      RFQ.deleteMany({}),
      Quotation.deleteMany({}),
      Approval.deleteMany({}),
      PurchaseOrder.deleteMany({}),
      Invoice.deleteMany({}),
    ]);

    const passwordHash = await bcrypt.hash('Password@123', 10);

    // 1. Create Admin
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@vendorbridge.local',
      passwordHash,
      role: 'admin',
      isActive: true,
    });

    // 2. Create Procurement Officer
    const officer = await User.create({
      name: 'Priya Sharma',
      email: 'officer@vendorbridge.local',
      passwordHash,
      role: 'procurement_officer',
      isActive: true,
    });

    // 3. Create Manager
    const manager = await User.create({
      name: 'Rajesh Verma',
      email: 'manager@vendorbridge.local',
      passwordHash,
      role: 'manager',
      isActive: true,
    });

    // 4. Create Vendor 1
    const vendorUser1 = await User.create({
      name: 'Apex Industrial Supplies',
      email: 'sales@apexsupplies.com',
      passwordHash,
      role: 'vendor',
      isActive: true,
    });

    const vendor1 = await Vendor.create({
      userRef: vendorUser1._id,
      companyName: 'Apex Industrial Supplies Pvt Ltd',
      category: ['Hardware', 'Electrical', 'Machinery'],
      gstNumber: '27AABCA1234F1Z5',
      contactPerson: 'Amit Patel',
      phone: '+91 9876543210',
      email: 'sales@apexsupplies.com',
      address: 'Plot 42, MIDC Industrial Area, Pune, Maharashtra 411018',
      status: 'approved',
      rating: 4.8,
    });

    vendorUser1.vendorProfileRef = vendor1._id;
    await vendorUser1.save();

    // 5. Create Vendor 2
    const vendorUser2 = await User.create({
      name: 'Nexus Tech Global',
      email: 'contact@nexustech.com',
      passwordHash,
      role: 'vendor',
      isActive: true,
    });

    const vendor2 = await Vendor.create({
      userRef: vendorUser2._id,
      companyName: 'Nexus Tech Solutions LLP',
      category: ['IT Equipment', 'Electronics', 'Peripherals'],
      gstNumber: '29ABCDE5678G2Z3',
      contactPerson: 'Neha Kulkarni',
      phone: '+91 9123456780',
      email: 'contact@nexustech.com',
      address: '7th Floor, Silicon Valley Towers, Bengaluru, Karnataka 560100',
      status: 'approved',
      rating: 4.6,
    });

    vendorUser2.vendorProfileRef = vendor2._id;
    await vendorUser2.save();

    logger.info('🎉 Seed data populated successfully!');
    logger.info('Credentials for testing:');
    logger.info('Admin: admin@vendorbridge.local / Password@123');
    logger.info('Officer: officer@vendorbridge.local / Password@123');
    logger.info('Manager: manager@vendorbridge.local / Password@123');
    logger.info('Vendor 1: sales@apexsupplies.com / Password@123');
    logger.info('Vendor 2: contact@nexustech.com / Password@123');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    logger.error(`❌ Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
