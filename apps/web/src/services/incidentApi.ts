import { axiosInstance } from './axiosInstance';
import type { Incident, IncidentCategory, IncidentStatus } from '../types/api';

export interface CreateIncidentInput {
  title: string;
  description: string;
  category: IncidentCategory;
  location: string;
  latitude: number;
  longitude: number;
  imageUrl?: string | null;
}
export const incidentApi = {
  presignImage: async (input: { fileName: string; contentType: string; sizeBytes: number }) =>
    (await axiosInstance.post<{ uploadUrl: string; publicUrl: string }>('/uploads/presign', input)).data,
  list: async () => (await axiosInstance.get<Incident[]>('/incidents/')).data,
  mine: async () => (await axiosInstance.get<Incident[]>('/incidents/mine')).data,
  create: async (input: CreateIncidentInput) =>
    (await axiosInstance.post('/incidents/', input)).data,
  updateStatus: async (id: number, status: IncidentStatus, note: string) =>
    (await axiosInstance.patch(`/incidents/${id}/status`, { status, note })).data,
  createOpportunity: async (
    id: number,
    input: {
      title: string;
      description: string;
      materials: string;
      priority: string;
    },
  ) => (await axiosInstance.post(`/incidents/${id}/opportunities`, input)).data,
};
