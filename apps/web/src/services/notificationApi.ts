import { axiosInstance } from './axiosInstance';
export interface Notification { id: number; type: string; title: string; message: string; readAt: string | null; createdAt: string; }
export const notificationApi = { list: async () => (await axiosInstance.get<Notification[]>('/notifications')).data, unreadCount: async () => (await axiosInstance.get<{ count: number }>('/notifications/unread-count')).data, read: async (id: number) => axiosInstance.patch(`/notifications/${id}/read`), readAll: async () => axiosInstance.post('/notifications/read-all') };
