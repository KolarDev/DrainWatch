import { axiosInstance } from './axiosInstance';
import type { AuthResult } from '../types/api';

export interface LoginInput {
  email: string;
  password: string;
}
export interface ResidentRegistration {
  email: string;
  password: string;
}
export interface AgencyRegistration {
  name: string;
  email: string;
  password: string;
  organisationName: string;
  registrationNumber?: string;
  contactPerson: string;
  phone: string;
  address: string;
  materials: string;
}
export const authApi = {
  login: async (input: LoginInput) =>
    (await axiosInstance.post<AuthResult>('/auth/sign-in/email', input)).data,
  registerResident: async (input: ResidentRegistration) =>
    (await axiosInstance.post('/auth/sign-up/email', { ...input, name: input.email.split('@')[0] })).data,
  registerAgency: async (input: AgencyRegistration) =>
    (await axiosInstance.post('/agencies/register', input)).data,
  session: async () => (await axiosInstance.get<{ user: AuthResult['user'] | null }>('/auth/get-session')).data,
  logout: async () => (await axiosInstance.post('/auth/sign-out')).data,
};
