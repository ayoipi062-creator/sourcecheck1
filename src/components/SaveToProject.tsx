import { useState } from 'react';
import { FolderPlus, X } from 'lucide-react';
import { getProjects, createProject, addSourceToProject } from '@/lib/store';
import type { VerifiedSource, Project } from '@/lib/types';

interface Props {
  source: VerifiedSource;
  onSaved?: (project: Project) => void;
}

export default function SaveToProject({ source, onSaved }: Props) {
  const [open, setOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [newName, setNewName] = useState('');

  function openModal() {
    setProjects(getProjects());
    setOpen(true);
  }

  function saveToExisting(projectId: string) {
    addSourceToProject(projectId, source);
    const p = getProjects().find((x) => x.id === projectId)!;
    setOpen(false);
    onSaved?.(p);
  }

  function createAndSave() {
    if (!newName.trim()) return;
    const p = createProject(newName);
    addSourceToProject(p.id, source);
    setNewName('');
    setOpen(false);
    onSaved?.(p);
  }

  if (!open) {
    return (
      <button
        onClick={openModal}
        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold bg-brand-600 text-white hover:bg-brand-700 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-soft"
      >
        <FolderPlus className="w-4 h-4" />
        Save to project
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-ink-900/40 dark:bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-fade-in"
      onClick={() => setOpen(false)}
    >
      <div
        className="bg-white dark:bg-ink-800 rounded-3xl w-full max-w-md p-6 shadow-lift animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-lg text-ink-900 dark:text-ink-100">Save to a project</h2>
          <button
            onClick={() => setOpen(false)}
            className="p-2 rounded-lg text-ink-400 dark:text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {projects.length > 0 && (
          <div className="space-y-2 mb-5">
            <p className="text-xs font-semibold text-ink-400 dark:text-ink-500 uppercase tracking-wide mb-2">Choose an existing project</p>
            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => saveToExisting(p.id)}
                className="w-full text-left px-4 py-3 rounded-xl border-2 border-ink-200 dark:border-ink-700 hover:border-brand-400 dark:hover:border-brand-600 hover:bg-brand-50/50 dark:hover:bg-brand-900/20 transition-all duration-200 flex items-center justify-between group"
              >
                <span className="font-bold text-sm text-ink-700 dark:text-ink-200 group-hover:text-brand-700 dark:group-hover:text-brand-400">{p.name}</span>
                <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/40 px-2 py-0.5 rounded-full border border-brand-200 dark:border-brand-800">
                  {p.sources.length} saved
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="border-t border-ink-100 dark:border-ink-700 pt-4">
          <p className="text-xs font-semibold text-ink-400 dark:text-ink-500 uppercase tracking-wide mb-2">Or create a new project</p>
          <div className="flex gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && createAndSave()}
              placeholder="Project name (e.g. Climate thesis)"
              className="flex-1 px-3.5 py-2.5 rounded-xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm text-ink-900 dark:text-ink-100 focus:outline-none focus:border-brand-500 transition-colors placeholder:text-ink-300 dark:placeholder:text-ink-500"
            />
            <button
              onClick={createAndSave}
              disabled={!newName.trim()}
              className="px-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold disabled:opacity-40 hover:bg-brand-700 transition-colors"
            >
              Create
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
