import apiClient from './client';

export const approvalsApi = {
  getPendingApprovals: async () => apiClient.get('/approvals/pending/'),
  getApprovalHistory: async () => apiClient.get('/approvals/history/'),
  approveProposal: async (proposalId, comments = '') =>
    apiClient.post(`/event-requests/${proposalId}/approve/`, { comments }),
  rejectProposal: async (proposalId, reason) =>
    apiClient.post(`/event-requests/${proposalId}/reject/`, { reason }),
};

export default approvalsApi;
