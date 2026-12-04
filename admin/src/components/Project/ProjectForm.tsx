import { useState, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import Button from '@/components/Common/Button';
import ImageUpload from '@/components/Common/ImageUpload';
import ContainerChip from './ContainerChip';
import ScreenshotEditor from './ScreenshotEditor';
import StatsEditor from './StatsEditor';
import { cleanProject, projectProblem, suggestCode } from '@/lib/projectForm';
import { siteImage } from '@/lib/siteImage';
import { CARGO_ART, CONTAINER_PAINT, type ContainerColor, type ProjectInput } from '@/types/project.types';
import type { PublishStatus } from '@/types/post.types';

interface ProjectFormProps {
  initial: ProjectInput;
  isNew: boolean;
  isSaving: boolean;
  caseStudyPanel?: ReactNode;
  onSave: (project: ProjectInput) => Promise<void>;
  onCancel: () => void;
}

const FIELD = 'w-full h-11 px-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-violet-500';
const LABEL = 'block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5';
const HINT = 'mt-1 text-xs text-gray-500 dark:text-gray-400';
const CARD = 'bg-white/80 dark:bg-gray-800/80 border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-lg p-4 sm:p-6 space-y-5';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={CARD}>
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h2>
      {children}
    </section>
  );
}

export default function ProjectForm({ initial, isNew, isSaving, caseStudyPanel, onSave, onCancel }: ProjectFormProps) {
  const [project, setProject] = useState<ProjectInput>(initial);
  const [tagText, setTagText] = useState(initial.tags.join(', '));
  const set = <K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) =>
    setProject((current) => ({ ...current, [key]: value }));
  const text = (key: 'name' | 'line' | 'description' | 'code' | 'slug' | 'url' | 'employer' | 'voyage' | 'chains') =>
    ({ value: project[key] ?? '', onChange: (e: { target: { value: string } }) => set(key, e.target.value) });

  const save = async (status: PublishStatus) => {
    const next = cleanProject({ ...project, status, tags: tagText.split(',') });
    const problem = projectProblem(next);
    if (problem) return void toast.error(problem);
    await onSave(next);
  };
  const isLive = initial.status === 'published' && !isNew;

  return (
    <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); void save(isLive ? 'published' : 'draft'); }}>
      <Section title="The cargo">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={LABEL}>Name</label>
            <input id="name" className={FIELD} maxLength={60} placeholder="Kodiak Perps" {...text('name')} />
          </div>
          <div>
            <label htmlFor="line" className={LABEL}>One line</label>
            <input id="line" className={FIELD} maxLength={80} placeholder="Multichain perpetual futures" {...text('line')} />
          </div>
        </div>
        <div>
          <label htmlFor="description" className={LABEL}>Description</label>
          <textarea id="description" rows={3} maxLength={400}
            className={`${FIELD} h-auto py-2.5`} placeholder="What you built and why it mattered, in two sentences." {...text('description')} />
          <p className={HINT}>{project.description.length}/400</p>
        </div>
        <div>
          <label htmlFor="tags" className={LABEL}>Tags</label>
          <input id="tags" className={FIELD} value={tagText} onChange={(e) => setTagText(e.target.value)} placeholder="DeFi, Perps, Lead" />
          <p className={HINT}>Comma separated, up to six.</p>
        </div>
      </Section>

      <Section title="The container">
        <div className="flex flex-wrap items-end gap-4">
          <ContainerChip color={project.color} code={project.code} />
          <div>
            <label htmlFor="code" className={LABEL}>Container number</label>
            <div className="flex gap-2">
              <input id="code" className={`${FIELD} w-40 font-mono uppercase`} maxLength={10} placeholder="KDK 850001"
                value={project.code} onChange={(e) => set('code', e.target.value.toUpperCase())} />
              <Button type="button" variant="secondary" onClick={() => set('code', suggestCode(project.name))}>Suggest</Button>
            </div>
          </div>
        </div>
        <fieldset>
          <legend className={LABEL}>Paint</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CONTAINER_PAINT) as ContainerColor[]).map((color) => (
              <button key={color} type="button" onClick={() => set('color', color)} aria-pressed={project.color === color}
                aria-label={color} title={color}
                className={`h-10 w-14 rounded-md capitalize text-[11px] font-semibold transition ${project.color === color ? 'ring-2 ring-offset-2 ring-gray-900 dark:ring-white dark:ring-offset-gray-800' : 'opacity-80 hover:opacity-100'}`}
                style={{ background: CONTAINER_PAINT[color].side, color: CONTAINER_PAINT[color].text }}>
                {color}
              </button>
            ))}
          </div>
        </fieldset>
      </Section>

      <Section title="Screenshot">
        <ImageUpload label="Screenshot" hidePreview currentImageUrl={project.image ? siteImage(project.image) : ''}
          onUploadComplete={(url) => setProject((p) => ({ ...p, image: url || null, focus: url ? p.focus : null, annotations: url ? p.annotations : [] }))} />
        {project.image ? (
          <ScreenshotEditor image={siteImage(project.image)} focus={project.focus} annotations={project.annotations}
            onFocusChange={(focus) => set('focus', focus)} onAnnotationsChange={(a) => set('annotations', a)} />
        ) : (
          <div>
            <label htmlFor="art" className={LABEL}>No screenshot? Draw one of these</label>
            <select id="art" className={FIELD} value={project.art ?? ''} onChange={(e) => set('art', (e.target.value || null) as ProjectInput['art'])}>
              <option value="">Plain card</option>
              {CARGO_ART.map((art) => <option key={art.value} value={art.value}>{art.label}</option>)}
            </select>
          </div>
        )}
      </Section>

      <Section title="Details">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="url" className={LABEL}>Live link</label>
            <input id="url" type="url" className={FIELD} placeholder="https://" {...text('url')} />
          </div>
          <div>
            <label htmlFor="chains" className={LABEL}>Chains</label>
            <input id="chains" className={FIELD} maxLength={80} placeholder="14 mainnets, Solana included" {...text('chains')} />
          </div>
          <div>
            <label htmlFor="employer" className={LABEL}>Built at</label>
            <input id="employer" className={FIELD} maxLength={60} placeholder="Kodiak" {...text('employer')} />
          </div>
          <div>
            <label htmlFor="voyage" className={LABEL}>Voyage stop</label>
            <input id="voyage" className={FIELD} maxLength={60} placeholder="kodiak" {...text('voyage')} />
            <p className={HINT}>The id of the job on the Voyage timeline, if it belongs to one.</p>
          </div>
        </div>
        <div>
          <span className={LABEL}>Stats</span>
          <StatsEditor stats={project.stats} onChange={(stats) => set('stats', stats)} />
        </div>
        {!isNew && (
          <div>
            <label htmlFor="slug" className={LABEL}>Web address</label>
            <input id="slug" className={`${FIELD} font-mono`} maxLength={80} {...text('slug')} />
          </div>
        )}
      </Section>

      {caseStudyPanel}

      <section className={`${CARD} sm:flex sm:items-center sm:justify-between sm:space-y-0`}>
        <label className="flex items-center gap-3 text-sm font-semibold text-gray-800 dark:text-gray-200">
          <input type="checkbox" className="h-5 w-5 accent-violet-600" checked={project.onShip} onChange={(e) => set('onShip', e.target.checked)} />
          Ride on the ship in the hero
        </label>
        <div className="flex flex-wrap gap-2">
          {isLive ? (
            <>
              <Button type="submit" disabled={isSaving}>{isSaving ? 'Saving…' : 'Save'}</Button>
              <Button type="button" variant="secondary" disabled={isSaving} onClick={() => void save('draft')}>Unpublish</Button>
            </>
          ) : (
            <>
              <Button type="button" disabled={isSaving} onClick={() => void save('published')}>{isSaving ? 'Saving…' : 'Publish'}</Button>
              <Button type="submit" variant="secondary" disabled={isSaving}>Save draft</Button>
            </>
          )}
          <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        </div>
      </section>
    </form>
  );
}
