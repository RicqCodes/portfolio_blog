import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Edit, GripVertical, Plus, Trash2 } from 'lucide-react';
import Layout from '@/components/Layout/Layout';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import Modal from '@/components/Common/Modal';
import StatusBadge from '@/components/Common/StatusBadge';
import ContainerChip from '@/components/Project/ContainerChip';
import { useDeleteProject, useProjects, useReorderProjects, useUpdateProject } from '@/hooks/useProjects';
import { toProjectInput, type Project } from '@/types/project.types';

const SHIP_SLOTS = 6;

interface RowProps {
  project: Project;
  shipSlot: number | null;
  onToggle: (project: Project, change: Partial<Pick<Project, 'status' | 'onShip'>>) => void;
  onDelete: (project: Project) => void;
}

function ProjectRow({ project, shipSlot, onToggle, onDelete }: RowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: project.id });
  const isLive = project.status === 'published';
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-3 py-3 sm:px-4 xl:flex bg-white/70 dark:bg-gray-800/70 ${isDragging ? 'relative z-10 shadow-xl' : ''}`}
    >
      <button
        {...attributes}
        {...listeners}
        aria-label={`Drag to reorder ${project.name}`}
        className="cursor-grab rounded p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 active:cursor-grabbing"
      >
        <GripVertical className="h-5 w-5" />
      </button>
      <ContainerChip color={project.color} code={project.code} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/projects/${project.id}`} className="font-semibold text-gray-900 dark:text-white hover:underline">
            {project.name}
          </Link>
          <StatusBadge status={project.status} />
        </div>
        <p className="truncate text-sm text-gray-500 dark:text-gray-400">
          {project.line}
          {project.caseStudy && ` · case study ${project.caseStudy.status === 'published' ? 'live' : 'in draft'}`}
        </p>
      </div>
      <div className="col-span-3 flex flex-wrap items-center justify-end gap-1 xl:col-auto">
      <span className="mr-auto pl-10 text-xs text-gray-500 dark:text-gray-400 xl:mr-2 xl:w-24 xl:pl-0">
        {!project.onShip ? 'List only' : shipSlot ? `Ship slot ${shipSlot}` : 'Ship is full'}
      </span>
        <button
          onClick={() => onToggle(project, { onShip: !project.onShip })}
          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          {project.onShip ? 'Take off ship' : 'Put on ship'}
        </button>
        <button
          onClick={() => onToggle(project, { status: isLive ? 'draft' : 'published' })}
          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          {isLive ? 'Unpublish' : 'Publish'}
        </button>
        <Link to={`/projects/${project.id}`} title="Edit" className="rounded-lg p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
          <Edit className="h-4 w-4" />
        </Link>
        <button onClick={() => onDelete(project)} title="Delete" className="rounded-lg p-2 text-gray-600 dark:text-gray-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}

/** The first six live projects marked for the ship ride on it, in list order. */
function shipSlots(projects: Project[]): Map<number, number> {
  const riding = projects.filter((p) => p.onShip && p.status === 'published').slice(0, SHIP_SLOTS);
  return new Map(riding.map((p, index) => [p.id, index + 1]));
}

export default function ProjectList() {
  const { data: projects = [], isLoading, error } = useProjects();
  const reorder = useReorderProjects();
  const update = useUpdateProject('Updated');
  const remove = useDeleteProject();
  const [toDelete, setToDelete] = useState<Project | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const slots = shipSlots(projects);

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = projects.findIndex((p) => p.id === active.id);
    const to = projects.findIndex((p) => p.id === over.id);
    reorder.mutate(arrayMove(projects, from, to));
  };

  return (
    <Layout>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Projects</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            The cargo on the site. Drag to set the order; the first {SHIP_SLOTS} live ones marked for the ship ride on it.
          </p>
        </div>
        <Link to="/projects/new" className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700">
          <Plus className="h-4 w-4" /> New project
        </Link>
      </div>

      {isLoading && <LoadingSpinner />}
      {error && <p className="text-red-600 dark:text-red-400">Could not load projects. Is the API running?</p>}
      {!isLoading && !error && projects.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 p-10 text-center text-gray-600 dark:text-gray-400">
          No projects yet. <Link to="/projects/new" className="font-semibold underline">Add the first one</Link>.
        </div>
      )}

      {projects.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={projects.map((p) => p.id)} strategy={verticalListSortingStrategy}>
            <ul className="divide-y divide-gray-200 dark:divide-gray-700 overflow-hidden rounded-2xl border border-gray-200/60 dark:border-gray-700/60 shadow-lg">
              {projects.map((project) => (
                <ProjectRow
                  key={project.id}
                  project={project}
                  shipSlot={slots.get(project.id) ?? null}
                  onToggle={(p, change) => update.mutate({ id: p.id, input: { ...toProjectInput(p), ...change } })}
                  onDelete={setToDelete}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      <Modal isOpen={toDelete !== null} onClose={() => setToDelete(null)} title="Delete project">
        <p className="mb-6 text-gray-600 dark:text-gray-400">
          Delete {toDelete?.name}? It leaves the site at once and cannot be undone.
          {toDelete?.caseStudy && ' Its case study stays under Writing.'}
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setToDelete(null)} className="rounded-lg bg-gray-100 px-4 py-2 font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-300">
            Keep it
          </button>
          <button
            onClick={async () => {
              if (toDelete) await remove.mutateAsync(toDelete.id);
              setToDelete(null);
            }}
            className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
          >
            Delete project
          </button>
        </div>
      </Modal>
    </Layout>
  );
}
