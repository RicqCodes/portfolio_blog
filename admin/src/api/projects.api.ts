import apiClient from './client';
import type { Project, ProjectInput } from '@/types/project.types';

export const getProjects = async (): Promise<Project[]> => (await apiClient.get('/admin/projects')).data;

export const getProject = async (id: number): Promise<Project> => (await apiClient.get(`/admin/projects/${id}`)).data;

export const createProject = async (input: ProjectInput): Promise<Project> =>
  (await apiClient.post('/admin/projects', input)).data;

export const updateProject = async (id: number, input: ProjectInput): Promise<Project> =>
  (await apiClient.put(`/admin/projects/${id}`, input)).data;

export const deleteProject = async (id: number): Promise<void> => {
  await apiClient.delete(`/admin/projects/${id}`);
};

export const reorderProjects = async (ids: number[]): Promise<Project[]> =>
  (await apiClient.put('/admin/projects/order', { ids })).data;

export const startCaseStudy = async (id: number): Promise<Project> =>
  (await apiClient.post(`/admin/projects/${id}/case-study`)).data;
