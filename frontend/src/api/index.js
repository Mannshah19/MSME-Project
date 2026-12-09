import api from "./axios";

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  getMe: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/profile", data),
  forgotPassword: (email) => api.post("/auth/forgot-password", { email }),
  resetPassword: (token, password) =>
    api.post(`/auth/reset-password/${token}`, { password }),
  changePassword: (data) => api.put("/auth/change-password", data),
};

export const categoryAPI = {
  getAll: () => api.get("/categories"),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post("/categories", data),
  update: (id, data) => api.put(`/categories/${id}`, data),
};

export const serviceAPI = {
  getAll: (params) => api.get("/services", { params }),
  getRecommended: () => api.get("/services/recommended"),
  getMine: () => api.get("/services/my"),
  getById: (id) => api.get(`/services/${id}`),
  create: (data) => api.post("/services", data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`),
};

export const requestAPI = {
  create: (data) => api.post("/requests", data),
  getMyRequests: (params) => api.get("/requests/my-requests", { params }),
  getById: (id) => api.get(`/requests/${id}`),
  updateStatus: (id, status) => api.patch(`/requests/${id}/status`, { status }),
  uploadDocuments: (requestId, formData) =>
    api.post(`/requests/${requestId}/documents`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getDocuments: (requestId) => api.get(`/requests/${requestId}/documents`),
  uploadDeliverable: (requestId, formData) =>
    api.post(`/requests/${requestId}/deliverable`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getMessages: (requestId) => api.get(`/requests/${requestId}/messages`),
  sendMessage: (requestId, body) => api.post(`/requests/${requestId}/messages`, { body }),
};

export const providerAPI = {
  register: (data) => api.post("/providers/register", data),
  getById: (id) => api.get(`/providers/${id}`),
  getMe: () => api.get("/providers/me"),
  update: (data) => api.put("/providers/profile", data),
  uploadCredential: (formData) =>
    api.post("/providers/credentials", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getDashboard: () => api.get("/providers/dashboard"),
  getRequests: (params) => api.get("/providers/requests", { params }),
  getEarnings: () => api.get("/providers/earnings"),
  verifyDocument: (docId, data) =>
    api.patch(`/providers/documents/${docId}/verify`, data),
  updateTask: (taskId, data) => api.patch(`/providers/tasks/${taskId}`, data),
  addTask: (requestId, data) =>
    api.post(`/providers/requests/${requestId}/tasks`, data),
  search: (params) => api.get("/providers/search", { params }),
};

export const subscriptionAPI = {
  create: (data) => api.post("/subscriptions", data),
  getMy: () => api.get("/subscriptions/my"),
  updateStatus: (id, status) =>
    api.patch(`/subscriptions/${id}/status`, { status }),
};

export const paymentAPI = {
  createOrder: (data) => api.post("/payments/create-order", data),
  verify: (data) => api.post("/payments/verify", data),
  getMy: () => api.get("/payments/my"),
};

export const reviewAPI = {
  submit: (data) => api.post("/reviews", data),
  getByProvider: (providerId) => api.get(`/reviews/provider/${providerId}`),
  reply: (id, reply) => api.patch(`/reviews/${id}/reply`, { reply }),
};

export const complaintAPI = {
  raise: (data) => api.post("/complaints", data),
  getMy: () => api.get("/complaints/my"),
};

export const delayedPaymentAPI = {
  getMy: () => api.get("/delayed-payments"),
  create: (data) => api.post("/delayed-payments", data),
  update: (id, data) => api.patch(`/delayed-payments/${id}`, data),
  remove: (id) => api.delete(`/delayed-payments/${id}`),
};

export const notificationAPI = {
  getMy: () => api.get("/notifications"),
  markAllRead: () => api.patch("/notifications/read-all"),
  markOneRead: (id) => api.patch(`/notifications/${id}/read`),
};

export const assistantAPI = {
  chat: (message) => api.post('/assistant/chat', { message }),
};

export const adminAPI = {
  getDashboard: () => api.get("/admin/dashboard"),
  getServices: (params) => api.get("/admin/services", { params }),
  getProviders: (params) => api.get("/admin/providers", { params }),
  verifyProvider: (id, data) =>
    api.patch(`/admin/providers/${id}/verify`, data),
  getRequests: (params) => api.get("/admin/requests", { params }),
  getPayments: () => api.get("/admin/payments"),
  updatePayoutStatus: (id, payoutStatus) =>
    api.patch(`/admin/payments/${id}/payout`, { payoutStatus }),
  approveService: (id, data) =>
    api.patch(`/admin/services/${id}/approve`, data),
  getUsers: (params) => api.get("/admin/users", { params }),
  toggleUser: (id) => api.patch(`/admin/users/${id}/toggle`),
  getComplaints: (params) => api.get("/admin/complaints", { params }),
  resolveComplaint: (id, data) =>
    api.patch(`/admin/complaints/${id}/resolve`, data),
  createCategory: (data) => api.post("/admin/categories", data),
  updateCategory: (id, data) => api.put(`/admin/categories/${id}`, data),
};
