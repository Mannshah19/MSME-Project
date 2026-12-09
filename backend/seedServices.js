require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Provider = require('./src/models/Provider');
const Category = require('./src/models/Category');
const Service = require('./src/models/Service');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  const categories = await Category.find({});
  const catMap = {};
  categories.forEach(c => { catMap[c.slug] = c._id; });

  let providerUser = await User.findOne({ email: 'demo.ca@vyaparsetu.in' });
  if (!providerUser) {
    providerUser = await User.create({ name: 'CA Priya Sharma', email: 'demo.ca@vyaparsetu.in', passwordHash: 'Provider@123', phone: '9876543210', role: 'provider', businessName: 'Sharma & Associates' });
  }

  let provider = await Provider.findOne({ userId: providerUser._id });
  if (!provider) {
    provider = await Provider.create({
      userId: providerUser._id, displayName: 'CA Priya Sharma', qualification: 'CA',
      regNumber: 'ICAI-MH-123456', bio: '10+ years experience in GST, ITR and business compliance for MSMEs across Maharashtra.',
      yearsOfExperience: 10, specialisations: ['GST Filing', 'ITR', 'Bookkeeping', 'Company Registration'],
      city: 'Mumbai', state: 'Maharashtra', verificationStatus: 'verified',
      ratingSummary: { average: 4.8, count: 124 },
    });
  }

  await Service.deleteMany({ providerId: provider._id });

  const services = [
    {
      title: 'GST Registration for New Business',
      description: 'Complete GST registration for your new business. We handle all documentation, filing, and follow-up with the GST department. Get your GSTIN within 3-5 working days.',
      categoryId: catMap['gst'], pricingType: 'one_time', price: 1499, turnaroundDays: 5,
      deliverables: ['GSTIN Certificate', 'GST Registration Acknowledgement', 'Login Credentials'],
      requiredDocs: [{ docName: 'PAN Card', required: true }, { docName: 'Aadhaar Card', required: true }, { docName: 'Business Address Proof', required: true }, { docName: 'Bank Statement', required: true }],
      taskTemplate: [{ title: 'Document Verification', order: 1 }, { title: 'Application Filing on GST Portal', order: 2 }, { title: 'ARN Generation', order: 3 }, { title: 'GSTIN Certificate Delivery', order: 4 }],
      tags: ['GST', 'Registration', 'New Business'], ratingSummary: { average: 4.9, count: 87 },
    },
    {
      title: 'Monthly GST Return Filing (GSTR-1 & GSTR-3B)',
      description: 'Hassle-free monthly GST return filing. We reconcile your sales/purchase data, file GSTR-1 and GSTR-3B on time, and ensure zero late fees.',
      categoryId: catMap['gst'], pricingType: 'recurring', price: 999, billingCycle: 'monthly', turnaroundDays: 3,
      deliverables: ['Filed GSTR-1 Acknowledgement', 'Filed GSTR-3B Acknowledgement', 'Tax Payment Challan'],
      requiredDocs: [{ docName: 'Sales Invoices', required: true }, { docName: 'Purchase Invoices', required: true }, { docName: 'Bank Statement', required: true }],
      taskTemplate: [{ title: 'Collect & Verify Invoices', order: 1 }, { title: 'GSTR-2B Reconciliation', order: 2 }, { title: 'File GSTR-1', order: 3 }, { title: 'File GSTR-3B & Pay Tax', order: 4 }],
      tags: ['GST', 'Monthly Filing', 'GSTR-1', 'GSTR-3B'], ratingSummary: { average: 4.8, count: 203 },
    },
    {
      title: 'Business ITR Filing (ITR-3 / ITR-4)',
      description: 'Accurate income tax return filing for business owners, freelancers, and professionals. Includes tax planning advice and maximum deduction optimization.',
      categoryId: catMap['income-tax'], pricingType: 'one_time', price: 2499, turnaroundDays: 7,
      deliverables: ['Filed ITR Acknowledgement (ITR-V)', 'Tax Computation Sheet', 'Form 26AS Reconciliation'],
      requiredDocs: [{ docName: 'PAN Card', required: true }, { docName: 'Aadhaar Card', required: true }, { docName: 'Form 26AS', required: true }, { docName: 'Bank Statements', required: true }, { docName: 'Business P&L Statement', required: false }],
      taskTemplate: [{ title: 'Document Collection & Review', order: 1 }, { title: 'Income Computation', order: 2 }, { title: 'Tax Calculation & Optimization', order: 3 }, { title: 'ITR Filing & Verification', order: 4 }],
      tags: ['ITR', 'Income Tax', 'Business'], ratingSummary: { average: 4.7, count: 156 },
    },
    {
      title: 'Monthly Bookkeeping & Accounts (Tally/Zoho)',
      description: 'Professional monthly bookkeeping service. We maintain your books in Tally or Zoho Books, prepare monthly P&L and Balance Sheet, and keep you audit-ready.',
      categoryId: catMap['accounting'], pricingType: 'recurring', price: 2999, billingCycle: 'monthly', turnaroundDays: 5,
      deliverables: ['Monthly P&L Statement', 'Balance Sheet', 'Bank Reconciliation Statement', 'Tally/Zoho Data File'],
      requiredDocs: [{ docName: 'Bank Statements', required: true }, { docName: 'Sales Invoices', required: true }, { docName: 'Purchase Bills', required: true }, { docName: 'Expense Vouchers', required: false }],
      taskTemplate: [{ title: 'Data Entry & Voucher Posting', order: 1 }, { title: 'Bank Reconciliation', order: 2 }, { title: 'P&L & Balance Sheet Preparation', order: 3 }, { title: 'Report Delivery', order: 4 }],
      tags: ['Bookkeeping', 'Tally', 'Accounts', 'Monthly'], ratingSummary: { average: 4.9, count: 98 },
    },
    {
      title: 'Udyam Registration Assistance (Optional)',
      description: 'Optional professional guidance for the free official Udyam process. The Government registration fee is ₹0; this plan covers document guidance and application support.',
      categoryId: catMap['business-registration'], pricingType: 'one_time', price: 799, turnaroundDays: 2,
      deliverables: ['Udyam Registration Certificate', 'Udyam Registration Number'],
      requiredDocs: [{ docName: 'Aadhaar Card', required: true }, { docName: 'PAN Card', required: true }, { docName: 'Business Bank Account Details', required: true }],
      taskTemplate: [{ title: 'Document Verification', order: 1 }, { title: 'Portal Registration', order: 2 }, { title: 'Certificate Generation', order: 3 }],
      tags: ['MSME', 'Udyam', 'Registration'], ratingSummary: { average: 4.9, count: 312 },
    },
    {
      title: 'Private Limited Company Incorporation',
      description: 'End-to-end Pvt Ltd company registration including DIN, DSC, name approval, MOA/AOA drafting, and Certificate of Incorporation.',
      categoryId: catMap['roc'], pricingType: 'one_time', price: 9999, turnaroundDays: 15,
      deliverables: ['Certificate of Incorporation', 'MOA & AOA', 'PAN & TAN of Company', 'DIN for Directors', 'Share Certificates'],
      requiredDocs: [{ docName: 'Director PAN Cards', required: true }, { docName: 'Director Aadhaar Cards', required: true }, { docName: 'Registered Office Address Proof', required: true }, { docName: 'Passport Photos', required: true }],
      taskTemplate: [{ title: 'Name Availability Check & Reservation', order: 1 }, { title: 'DIN & DSC Application', order: 2 }, { title: 'MOA & AOA Drafting', order: 3 }, { title: 'SPICe+ Form Filing', order: 4 }, { title: 'Certificate of Incorporation', order: 5 }],
      tags: ['Company Registration', 'Pvt Ltd', 'Incorporation'], ratingSummary: { average: 4.8, count: 67 },
    },
    {
      title: 'CMA Data & Project Report for Bank Loan',
      description: 'Professional CMA Data preparation and detailed Project Report for MSME bank loans, MUDRA loans, and government schemes. Increases loan approval chances.',
      categoryId: catMap['advisory'], pricingType: 'one_time', price: 4999, turnaroundDays: 7,
      deliverables: ['CMA Data Report', 'Detailed Project Report', 'Financial Projections (5 years)', 'Loan Application Assistance'],
      requiredDocs: [{ docName: 'Last 3 Years ITR', required: true }, { docName: 'Bank Statements (2 years)', required: true }, { docName: 'Business Plan', required: false }, { docName: 'Existing Loan Details', required: false }],
      taskTemplate: [{ title: 'Financial Data Analysis', order: 1 }, { title: 'CMA Data Preparation', order: 2 }, { title: 'Project Report Drafting', order: 3 }, { title: 'Review & Delivery', order: 4 }],
      tags: ['CMA Data', 'Project Report', 'Bank Loan', 'MUDRA'], ratingSummary: { average: 4.7, count: 45 },
    },
    {
      title: 'Quarterly TDS Return Filing',
      description: 'Accurate quarterly TDS return filing (Form 24Q/26Q). We calculate TDS liability, file returns on time, and generate Form 16/16A for your employees and vendors.',
      categoryId: catMap['income-tax'], pricingType: 'recurring', price: 1499, billingCycle: 'quarterly', turnaroundDays: 4,
      deliverables: ['Filed TDS Return Acknowledgement', 'Form 16/16A', 'Challan Details'],
      requiredDocs: [{ docName: 'Salary Details / Vendor Payments', required: true }, { docName: 'TAN Certificate', required: true }, { docName: 'Previous TDS Challans', required: false }],
      taskTemplate: [{ title: 'Data Collection & Verification', order: 1 }, { title: 'TDS Computation', order: 2 }, { title: 'Return Filing', order: 3 }, { title: 'Form 16/16A Generation', order: 4 }],
      tags: ['TDS', 'Quarterly Filing', 'Form 16'], ratingSummary: { average: 4.6, count: 89 },
    },
  ];

  const created = await Service.insertMany(services.map(s => ({ ...s, providerId: provider._id, approvalStatus: 'approved', isActive: true })));
  console.log(`✅ ${created.length} demo services seeded`);
  console.log('🚀 Demo data ready!');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
