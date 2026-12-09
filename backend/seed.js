require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Category = require('./src/models/Category');

const categories = [
  { name: 'GST & Indirect Tax', slug: 'gst', description: 'GST Registration, Monthly/Quarterly GSTR-1 & GSTR-3B Filing, Annual Return, GST Reconciliation', icon: 'calculator', order: 1, defaultDocChecklist: [{ docName: 'Sales Invoices', required: true }, { docName: 'Purchase Invoices', required: true }, { docName: 'Bank Statement', required: true }, { docName: 'GSTIN Certificate', required: false }] },
  { name: 'Accounting & Bookkeeping', slug: 'accounting', description: 'Monthly Tally/Zoho Bookkeeping, Balance Sheet & P&L Preparation, Accounts Payable/Receivable', icon: 'file-text', order: 2, defaultDocChecklist: [{ docName: 'Bank Statements', required: true }, { docName: 'Sales Invoices', required: true }, { docName: 'Purchase Bills', required: true }, { docName: 'Expense Vouchers', required: false }] },
  { name: 'Income Tax & TDS', slug: 'income-tax', description: 'Business ITR Filing, Quarterly TDS Returns, Tax Audit Assistance, Advance Tax Calculation', icon: 'trending-up', order: 3, defaultDocChecklist: [{ docName: 'Form 26AS', required: true }, { docName: 'Bank Statements', required: true }, { docName: 'PAN Card', required: true }, { docName: 'Aadhaar Card', required: true }, { docName: 'Previous ITR', required: false }] },
  { name: 'Business Registration & Licences', slug: 'business-registration', description: 'Udyam (MSME) Registration, Shop & Establishment Act, FSSAI Licence, Trade Licence, Partnership Deed', icon: 'building-2', order: 4, defaultDocChecklist: [{ docName: 'PAN Card', required: true }, { docName: 'Aadhaar Card', required: true }, { docName: 'Address Proof', required: true }, { docName: 'Passport Photo', required: true }] },
  { name: 'ROC & Company Compliance', slug: 'roc', description: 'Pvt Ltd / LLP Incorporation, Annual ROC Filings (AOC-4, MGT-7), Director KYC', icon: 'briefcase', order: 5, defaultDocChecklist: [{ docName: 'MOA & AOA', required: true }, { docName: 'Director PAN', required: true }, { docName: 'Director Aadhaar', required: true }, { docName: 'Registered Office Proof', required: true }] },
  { name: 'Advisory & Documentation', slug: 'advisory', description: 'CMA Data & Project Reports for Bank Loans, Pitch Decks, MSME Subsidy Consulting', icon: 'users', order: 6, defaultDocChecklist: [{ docName: 'Business Plan', required: false }, { docName: 'Financial Statements', required: true }, { docName: 'Bank Statements (2 years)', required: true }] },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Category.deleteMany({});
    await User.deleteMany({ role: 'admin' });

    await Category.insertMany(categories);
    console.log('✅ Categories seeded');

    await User.create({
      name: 'VyaparSetu Admin',
      email: 'admin@vyaparsetu.in',
      passwordHash: 'Admin@123',
      phone: '9999999999',
      role: 'admin',
      isActive: true,
    });
    console.log('✅ Admin user created: admin@vyaparsetu.in / Admin@123');

    console.log('\n🚀 Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
