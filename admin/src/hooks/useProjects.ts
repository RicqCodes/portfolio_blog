import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  createProject,
  deleteProject,
  getProject,
  getProjects,
  reorderProjects,
  startCaseStudy,
  updateProject,
} from '@/api/projects.api';
import { apiErrorMessage } from '@/lib/apiError';
import type { Project, ProjectInput } from '@/types/project.types';

const KEY = ['projects'];

export const useProjects = () => useQuery({ queryKey: KEY, queryFn: getProjects });

export const useProject = (id: number) =>
  useQuery({ queryKey: [...KEY, id], queryFn: () => getProject(id), enabled: Number.isInteger(id) && id > 0 });

const useProjectMutation = <T,>(mutationFn: (vars: T) => Promise<unknown>, success: string, failure: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      if (success) toast.success(success);
    },
    onError: (error) => toast.error(apiErrorMessage(error, failure)),
  });
};

export const useCreateProject = () =>
  useProjectMutation((input: ProjectInput) => createProject(input), 'Project saved', 'Could not save the project');

export const useUpdateProject = (success = 'Project saved') =>
  useProjectMutation(
    ({ id, input }: { id: number; input: ProjectInput }) => updateProject(id, input),
    success,
    'Could not save the project',
  );

export const useDeleteProject = () =>
  useProjectMutation((id: number) => deleteProject(id), 'Project deleted', 'Could not delete the project');

export const useStartCaseStudy = () =>
  useProjectMutation((id: number) => startCaseStudy(id), '', 'Could not start the case study');

/** Moves rows at once and rolls back if the save fails, so dragging feels instant. */
export const useReorderProjects = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ordered: Project[]) => reorderProjects(ordered.map((p) => p.id)),
    onMutate: async (ordered) => {
      await queryClient.cancelQueries({ queryKey: KEY });
      const previous = queryClient.getQueryData<Project[]>(KEY);
      queryClient.setQueryData(KEY, ordered);
      return { previous };
    },
    onError: (error, _ordered, context) => {
      queryClient.setQueryData(KEY, context?.previous);
      toast.error(apiErrorMessage(error, 'Could not save the new order'));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
};
