const ServiceRequest = require('../models/ServiceRequest');
const Subscription = require('../models/Subscription');
const Document = require('../models/Document');
const Service = require('../models/Service');

const limitWindow = new Map();

const cleanText = (value) => String(value || '').replace(/[<>]/g, '').trim().slice(0, 1200);

const getContext = async (userId) => {
  const [requests, subscriptions] = await Promise.all([
    ServiceRequest.find({ userId })
      .populate('serviceId', 'title requiredDocs')
      .sort('-createdAt')
      .limit(8)
      .lean(),
    Subscription.find({ userId })
      .populate('serviceId', 'title')
      .sort('-createdAt')
      .limit(8)
      .lean(),
  ]);

  const requestIds = requests.map((request) => request._id);
  const documents = requestIds.length
    ? await Document.find({ requestId: { $in: requestIds }, isDeliverable: false }).select('requestId docType verificationStatus remarks').lean()
    : [];

  return {
    user: { name: userId.name, role: userId.role, businessName: userId.businessName || '' },
    requests: requests.map((request) => ({
      id: request._id,
      number: request.requestNumber,
      service: request.serviceId?.title || 'Service',
      requiredDocs: request.serviceId?.requiredDocs || [],
      status: request.status,
      dueDate: request.dueDate || null,
      documents: documents.filter((document) => document.requestId.toString() === request._id.toString()),
    })),
    subscriptions: subscriptions.map((subscription) => ({
      service: subscription.serviceId?.title || 'Subscription',
      status: subscription.status,
      nextBillingDate: subscription.nextBillingDate || null,
    })),
  };
};

const fallbackReply = (message, context) => {
  const text = message.toLowerCase();
  if (text.includes('document') || text.includes('upload') || text.includes('missing')) {
    const pending = context.requests.flatMap((request) => {
      const required = request.requiredDocs || [];
      const uploaded = request.documents.map((document) => String(document.docType || '').toLowerCase());
      return required.filter((document) => document.required && !uploaded.some((item) => item.includes(document.docName.toLowerCase()))).map((document) => document.docName);
    });
    return pending.length ? `You still have these documents to provide: ${pending.join(', ')}. Open the related request to upload them securely.` : 'I could not find a missing required document in your active requests. Open the request document vault to check verification remarks.';
  }
  if (text.includes('status') || text.includes('request') || text.includes('progress')) {
    return context.requests.length ? `Your latest request is ${context.requests[0].service}, currently marked “${context.requests[0].status.replaceAll('_', ' ')}”. Open My Workspace for the task timeline and provider updates.` : 'You do not have a service request yet. Browse Services to choose a service and start a request.';
  }
  if (text.includes('subscription') || text.includes('renew') || text.includes('billing')) {
    return context.subscriptions.length ? `Your latest subscription is ${context.subscriptions[0].service}, with status “${context.subscriptions[0].status}”. ${context.subscriptions[0].nextBillingDate ? `The next billing date is ${new Date(context.subscriptions[0].nextBillingDate).toLocaleDateString('en-IN')}.` : 'The next billing date is not available yet.'}` : 'You do not have an active subscription. You can choose a recurring service from the Services catalogue.';
  }
  if (text.includes('expert') || text.includes('help') || text.includes('service')) return 'Tell me what your business needs help with, such as GST, bookkeeping, registrations, payroll, or a bank-loan report. I can point you to the right service and documents.';
  return 'I can help you understand services, required documents, request progress, subscriptions, and next steps. For tax or legal decisions, use the guide to prepare questions for a verified expert.';
};

const callOpenAI = async (message, context) => {
  if (!process.env.OPENAI_API_KEY) return null;
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      instructions: 'You are VyaparSetu Guide. Give concise, plain-language help about the marketplace workflow using only the supplied context. Do not give definitive tax, legal, financial, or regulatory advice. Do not claim to file, approve, verify, refund, or change anything. If a decision needs an expert, say so and suggest the relevant next action. Never reveal private context beyond what helps the signed-in user.',
      input: `User context:\n${JSON.stringify(context)}\n\nUser question:\n${message}`,
      max_output_tokens: 300,
    }),
  });
  if (!response.ok) throw new Error(`OpenAI request failed with ${response.status}`);
  const data = await response.json();
  return data.output_text || data.output?.flatMap((item) => item.content || []).map((item) => item.text).filter(Boolean).join(' ') || null;
};

exports.chat = async (req, res, next) => {
  try {
    const message = cleanText(req.body.message);
    if (!message) return res.status(400).json({ success: false, message: 'Ask a question to start a conversation.' });
    const now = Date.now();
    const key = req.user._id.toString();
    const recent = limitWindow.get(key) || [];
    const active = recent.filter((timestamp) => now - timestamp < 60 * 60 * 1000);
    if (active.length >= 30) return res.status(429).json({ success: false, message: 'Guide limit reached for this hour. Please try again later.' });
    active.push(now);
    limitWindow.set(key, active);

    const context = await getContext(req.user);
    let answer;
    try {
      answer = await callOpenAI(message, context);
    } catch (error) {
      answer = null;
    }
    res.json({ success: true, data: { answer: answer || fallbackReply(message, context), mode: answer ? 'ai' : 'guide' } });
  } catch (err) { next(err); }
};
