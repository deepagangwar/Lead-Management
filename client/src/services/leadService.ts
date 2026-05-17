import api from './api';
import type {
  LeadFilters,
  LeadFormData,
  LeadResponse,
  LeadsResponse,
} from '../types';

export const leadService = {
  async getLeads(filters: LeadFilters = {}) {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.source) params.set('source', filters.source);
    if (filters.search) params.set('search', filters.search);
    if (filters.sort) params.set('sort', filters.sort);
    if (filters.page) params.set('page', String(filters.page));

    const { data } = await api.get<LeadsResponse>(`/leads?${params.toString()}`);
    return data;
  },

  async getLead(id: string) {
    const { data } = await api.get<LeadResponse>(`/leads/${id}`);
    return data.data;
  },

  async createLead(payload: LeadFormData) {
    const { data } = await api.post<LeadResponse>('/leads', payload);
    return data.data;
  },

  async updateLead(id: string, payload: Partial<LeadFormData>) {
    const { data } = await api.put<LeadResponse>(`/leads/${id}`, payload);
    return data.data;
  },

  async deleteLead(id: string) {
    await api.delete(`/leads/${id}`);
  },

  async exportCsv(filters: LeadFilters = {}) {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.source) params.set('source', filters.source);
    if (filters.search) params.set('search', filters.search);
    if (filters.sort) params.set('sort', filters.sort);

    const response = await api.get(`/leads/export/csv?${params.toString()}`, {
      responseType: 'blob',
    });
    return response.data as Blob;
  },
};
