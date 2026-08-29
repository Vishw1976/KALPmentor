import bcrypt from 'bcryptjs';
import { User } from '../modules/users/user.model.js';
import { Vendor } from '../modules/vendors/vendor.model.js';
import { logger } from '../utils/logger.js';

export const seedDemoDataIfNeeded = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) return;

    logger.info('🌱 Database is empty. Seeding initial demo roles and accounts...');

    const passwordHash = await bcrypt.hash('Password@123', 10);

    // 1. Admin
    await User.create({
      name: 'System Administrator',
      email: 'admin@vendorbridge.local',
      passwordHash,
      role: 'admin',
      isActive: true,
    });

    // 2. Procurement Officer
    await User.create({
      name: 'Priya Sharma (Officer)',
      email: 'officer@vendorbridge.local',
      passwordHash,
      role: 'procurement_officer',
      isActive: true,
    });

    // 3. Manager / Approver
    await User.create({
      name: 'Rajesh Verma (Manager)',
      email: 'manager@vendorbridge.local',
      passwordHash,
      role: 'manager',
      isActive: true,
    });

    // 4. Vendor 1
    const vendorUser1 = await User.create({
      name: 'Amit Patel (Apex Supplies)',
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

    // 5. Vendor 2
    const vendorUser2 = await User.create({
      name: 'Neha Kulkarni (Nexus Tech)',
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

    logger.info('✅ Initial demo data seeded successfully!');
  } catch (err) {
    logger.error(`Error auto-seeding data: ${err.message}`);
  }
};
