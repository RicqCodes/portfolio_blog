import { Link, useNavigate, useParams } from 'react-router-dom';
import Layout from '@/components/Layout/Layout';
import Button from '@/components/Common/Button';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import StatusBadge from '@/components/Common/StatusBadge';
import ProjectForm from '@/components/Project/ProjectForm';
import { useCreateProject, useProject, useStartCaseStudy, useUpdateProject } from '@/hooks/useProjects';
import { EMPTY_PROJECT } from '@/lib/projectForm';
import { toProjectInput, type Project } from '@/types/project.types';

function CaseStudyPanel({ project }: { project: Project }) {
  const navigate = useNavigate();
  const start = useStartCaseStudy();
  const study = project.caseStudy;
  return (
    <section className="bg-white/80 dark:bg-gray-800/80 border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-lg p-4 sm:p-6">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">Case study</h2>
      {study ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="font-semibold text-gray-800 dark:text-gray-200">{study.title}</span>
          <StatusBadge status={study.status} />
          <Link to={`/posts/${study.id}/edit`} className="font-semibold text-violet-700 underline dark:text-violet-300">
            Open in the editor
          </Link>
          {study.status === 'draft' && (
            <span className="text-sm text-gray-500 dark:text-gray-400">Visitors see the link once it is published.</span>
          )}
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p className="text-sm text-gray-600 dark:text-gray-400">The long story behind this project, written with the block editor.</p>
          <Button
            type="button"
            variant="secondary"
            disabled={start.isPending}
            onClick={async () => {
              const updated = await start.mutateAsync(project.id);
              const id = (updated as Project).caseStudy?.id;
              if (id) navigate(`/posts/${id}/edit`);
            }}
          >
            {start.isPending ? 'Starting…' : 'Write case study'}
          </Button>
        </div>
      )}
    </section>
  );
}

export default function ProjectEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === undefined;
  const { data: project, isLoading } = useProject(Number(id));
  const create = useCreateProject();
  const update = useUpdateProject();

  if (!isNew && isLoading) return <Layout><LoadingSpinner /></Layout>;
  if (!isNew && !project) {
    return <Layout><p className="text-red-600 dark:text-red-400">That project does not exist. It may have been deleted.</p></Layout>;
  }

  return (
    <Layout>
      <div className="mb-6 flex items-center gap-3">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{isNew ? 'New project' : project!.name}</h1>
        {project && <StatusBadge status={project.status} />}
      </div>
      <ProjectForm
        key={project ? `${project.id}-${project.updatedAt}` : 'new'}
        isNew={isNew}
        initial={project ? toProjectInput(project) : EMPTY_PROJECT}
        isSaving={create.isPending || update.isPending}
        caseStudyPanel={project && <CaseStudyPanel project={project} />}
        onCancel={() => navigate('/projects')}
        onSave={async (input) => {
          if (isNew) {
            const created = await create.mutateAsync(input);
            navigate(`/projects/${(created as Project).id}`, { replace: true });
          } else {
            await update.mutateAsync({ id: project!.id, input });
          }
        }}
      />
    </Layout>
  );
}
