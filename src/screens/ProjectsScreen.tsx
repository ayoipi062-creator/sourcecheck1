import { useState, useEffect } from 'react';
import { FolderOpen, Plus, ArrowLeft, Trash2, StickyNote, Sparkles, Loader2, AlertTriangle, ExternalLink, Lock, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import {
  getProjects, getProject, createProject, renameProject, deleteProject,
  updateSourceNotes, setSourceAiSummary, removeSourceFromProject,
} from '@/lib/store';
import { getAiSummary } from '@/lib/api';
import type { Project, SavedSource } from '@/lib/types';
import CitationMaker from '@/components/CitationMaker';

interface Props {
  projectId?: string;
}

export default function ProjectsScreen({ projectId }: Props) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [newName, setNewName] = useState('');
  const [showNew, setShowNew] = useState(false);

  function refreshList() {
    setProjects(getProjects());
  }

  useEffect(() => {
    if (projectId) {
      setProject(getProject(projectId));
    } else {
      refreshList();
    }
  }, [projectId]);

  // ── Project list ──────────────────────────────────────────
  if (!projectId) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-ink-900 dark:text-ink-100 tracking-tight">My projects</h1>
            <p className="text-base text-ink-500 dark:text-ink-400 mt-1">Your saved sources and notes, stored on this device.</p>
          </div>
          <button
            onClick={() => setShowNew(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white text-sm font-bold shadow-lift hover:shadow-glow transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" /> New
          </button>
        </div>

        {showNew && (
          <div className="flex gap-2 p-4 rounded-2xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 shadow-soft animate-fade-down">
            <input
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newName.trim()) {
                  createProject(newName);
                  setNewName('');
                  setShowNew(false);
                  refreshList();
                }
              }}
              placeholder="Project name (e.g. Climate thesis)"
              className="flex-1 px-3.5 py-2.5 rounded-xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm text-ink-900 dark:text-ink-100 focus:outline-none focus:border-brand-500 transition-colors"
            />
            <button
              onClick={() => {
                if (newName.trim()) {
                  createProject(newName);
                  setNewName('');
                  setShowNew(false);
                  refreshList();
                }
              }}
              className="px-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors"
            >
              Create
            </button>
            <button
              onClick={() => { setShowNew(false); setNewName(''); }}
              className="px-3 py-2.5 rounded-xl text-sm text-ink-400 dark:text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        )}

        {projects.length === 0 && !showNew ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-20 h-20 rounded-3xl bg-ink-100 dark:bg-ink-800 flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-10 h-10 text-ink-300 dark:text-ink-600" />
            </div>
            <p className="text-ink-400 dark:text-ink-500 font-medium">No projects yet</p>
            <p className="text-sm text-ink-300 dark:text-ink-600 mt-1">Create one to start saving sources.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((p, i) => (
              <button
                key={p.id}
                onClick={() => (window.location.hash = `/projects/${p.id}`)}
                className="w-full text-left p-5 rounded-2xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 shadow-soft hover:shadow-card hover:border-brand-400 dark:hover:border-brand-600 hover:-translate-y-0.5 transition-all duration-200 animate-fade-up group"
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink-900 dark:text-ink-100 text-base group-hover:text-brand-700 dark:group-hover:text-brand-400 transition-colors">{p.name}</span>
                  <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/40 px-2.5 py-1 rounded-full border border-brand-200 dark:border-brand-800">
                    {p.sources.length} saved
                  </span>
                </div>
                <p className="text-xs text-ink-400 dark:text-ink-500 mt-2">
                  Created {new Date(p.createdAt).toLocaleDateString()}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── Single project ────────────────────────────────────────
  if (!project) {
    return (
      <div className="text-center py-20 text-ink-400 dark:text-ink-500 animate-fade-in">
        <p>Project not found.</p>
        <button onClick={() => (window.location.hash = '/projects')} className="mt-3 text-brand-700 dark:text-brand-400 text-sm font-bold">
          Back to projects
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => (window.location.hash = '/projects')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-400 dark:text-ink-500 hover:text-ink-700 dark:hover:text-ink-200 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> All projects
      </button>

      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-ink-900 dark:text-ink-100 flex-1 break-words tracking-tight">{project.name}</h1>
        <button
          onClick={() => {
            if (confirm('Delete this project and all its saved sources?')) {
              deleteProject(project.id);
              window.location.hash = '/projects';
            }
          }}
          className="p-2.5 rounded-xl text-ink-300 dark:text-ink-600 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          aria-label="Delete project"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {project.sources.length === 0 ? (
        <div className="text-center py-20 animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-ink-100 dark:bg-ink-800 flex items-center justify-center mx-auto mb-4">
            <FolderOpen className="w-8 h-8 text-ink-300 dark:text-ink-600" />
          </div>
          <p className="text-ink-400 dark:text-ink-500 font-medium">No sources saved yet</p>
          <p className="text-sm text-ink-300 dark:text-ink-600 mt-1">Use Check or Find to save sources here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {project.sources.map((src, i) => (
            <SourceDetail
              key={src.id}
              projectId={project.id}
              source={src}
              onUpdate={() => setProject(getProject(project.id)!)}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Single source inside a project ──────────────────────────
function SourceDetail({
  projectId,
  source,
  onUpdate,
  index,
}: {
  projectId: string;
  source: SavedSource;
  onUpdate: () => void;
  index: number;
}) {
  const [notes, setNotes] = useState(source.notes);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [showCitation, setShowCitation] = useState(false);
  const [showNotes, setShowNotes] = useState(true);
  const link = source.openAccessUrl || source.url;

  function saveNotes() {
    if (notes !== source.notes) updateSourceNotes(projectId, source.id, notes);
  }

  async function generateAi() {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await getAiSummary(source);
      if (res.summary) {
        setSourceAiSummary(projectId, source.id, res.summary);
        onUpdate();
      } else if (res.warning) {
        setAiError(res.warning);
      }
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'Could not generate a summary.');
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div
      className="rounded-2xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 shadow-soft hover:shadow-card transition-shadow overflow-hidden animate-fade-up"
      style={{ animationDelay: `${Math.min(index * 0.06, 0.4)}s` }}
    >
      {/* Source header */}
      <div className="p-5 border-b border-ink-100 dark:border-ink-700">
        <h3 className="font-bold text-ink-900 dark:text-ink-100 leading-snug">{source.title}</h3>
        {source.authors.length > 0 && (
          <p className="text-sm text-ink-500 dark:text-ink-400 mt-1">{source.authors.join(', ')}</p>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-ink-400 dark:text-ink-500">
          {source.year && <span className="font-medium">{source.year}</span>}
          {source.journal && <span className="italic">{source.journal}</span>}
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          {source.isOpenAccess ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="w-3 h-3" /> Free full text
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
              <Lock className="w-3 h-3" /> May be paywalled
            </span>
          )}
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 dark:text-brand-400 hover:text-brand-800 dark:hover:text-brand-300 transition-colors"
            >
              <ExternalLink className="w-3 h-3" /> Open
            </a>
          )}
        </div>
      </div>

      {/* AI summary */}
      <div className="p-5 border-b border-ink-100 dark:border-ink-700 bg-gradient-to-br from-brand-50/50 dark:from-brand-900/20 to-transparent">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-bold text-ink-700 dark:text-ink-200 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400" /> AI summary
          </span>
          {!source.aiSummary && (
            <button
              onClick={generateAi}
              disabled={aiLoading}
              className="text-xs font-bold text-brand-700 dark:text-brand-400 hover:text-brand-800 dark:hover:text-brand-300 disabled:opacity-40 transition-colors"
            >
              {aiLoading ? 'Generating...' : 'Generate'}
            </button>
          )}
        </div>
        {aiLoading && (
          <div className="flex items-center gap-2 text-sm text-ink-400 dark:text-ink-500 animate-fade-in">
            <Loader2 className="w-4 h-4 animate-spin" /> Reading the source details...
          </div>
        )}
        {aiError && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 text-xs border border-amber-200 dark:border-amber-800 animate-fade-down">
            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>{aiError}</span>
          </div>
        )}
        {source.aiSummary && (
          <div className="animate-fade-up">
            <p className="text-sm text-ink-700 dark:text-ink-300 leading-relaxed">{source.aiSummary}</p>
            <p className="text-xs text-amber-700 dark:text-amber-400 mt-2 font-medium bg-amber-50/80 dark:bg-amber-900/30 inline-block px-2 py-1 rounded-md">
              AI-generated — always check against the original source.
            </p>
          </div>
        )}
        {!source.aiSummary && !aiLoading && !aiError && (
          <p className="text-xs text-ink-400 dark:text-ink-500">
            Get a short, plain-language summary. Limited to 5 per day per device.
          </p>
        )}
      </div>

      {/* Citation */}
      <div className="border-b border-ink-100 dark:border-ink-700">
        <button
          onClick={() => setShowCitation((v) => !v)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-sm font-bold text-brand-700 dark:text-brand-400 hover:text-brand-800 dark:hover:text-brand-300 hover:bg-brand-50/50 dark:hover:bg-brand-900/20 transition-colors"
        >
          <span>Make a citation</span>
          {showCitation ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showCitation && (
          <div className="px-5 pb-5 animate-fade-down">
            <CitationMaker source={source} />
          </div>
        )}
      </div>

      {/* Notes */}
      <div className="border-b border-ink-100 dark:border-ink-700">
        <button
          onClick={() => setShowNotes((v) => !v)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-sm font-bold text-ink-600 dark:text-ink-300 hover:text-ink-800 dark:hover:text-ink-100 hover:bg-ink-50 dark:hover:bg-ink-700/50 transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <StickyNote className="w-4 h-4 text-ink-400 dark:text-ink-500" /> Your notes
          </span>
          {showNotes ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showNotes && (
          <div className="px-5 pb-5 animate-fade-down">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={saveNotes}
              rows={3}
              placeholder="Write your thoughts about this source..."
              className="w-full px-3.5 py-3 rounded-xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm text-ink-900 dark:text-ink-100 focus:outline-none focus:border-brand-500 transition-colors resize-none placeholder:text-ink-300 dark:placeholder:text-ink-500"
            />
          </div>
        )}
      </div>

      {/* Remove */}
      <div className="px-5 py-3">
        <button
          onClick={() => {
            if (confirm('Remove this source from the project?')) {
              removeSourceFromProject(projectId, source.id);
              onUpdate();
            }
          }}
          className="text-xs font-medium text-ink-300 dark:text-ink-600 hover:text-red-600 transition-colors"
        >
          Remove from project
        </button>
      </div>
    </div>
  );
}
