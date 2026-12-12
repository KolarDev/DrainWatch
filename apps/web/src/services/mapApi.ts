import { axiosInstance } from './axiosInstance';
export interface MapPoint { id: number; title: string; location: string; status: string; category?: string; latitude: number; longitude: number; }
export interface Hotspot { id: number; latitude: number; longitude: number; count: number; categories: string[] }
export interface MapOverview { incidents: MapPoint[]; opportunities: MapPoint[]; cleanups: MapPoint[]; hotspots: Hotspot[] }
export const mapApi = { overview: async () => (await axiosInstance.get<MapOverview>('/map/overview')).data, hotspots: async () => (await axiosInstance.get<Hotspot[]>('/map/hotspots')).data };
