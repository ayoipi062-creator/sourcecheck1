import type { Project, SavedSource, VerifiedSource } from './types';

const PROJECTS_KEY = 'sourcecheck:projects';
const DEVICE_ID_KEY = 'sourcecheck:device_id';

export function getDeviceId(): string {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

function loadAll(): Project[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Project[];
  } catch {
    return [];
  }
}

function saveAll(projects: Project[]): void {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

export function getProjects(): Project[] {
  return loadAll().sort((a, b) => b.createdAt - a.createdAt);
}

export function getProject(id: string): Project | null {
  return loadAll().find((p) => p.id === id) ?? null;
}

export function createProject(name: string): Project {
  const projects = loadAll();
  const project: Project = {
    id: crypto.randomUUID(),
    name: name.trim(),
    createdAt: Date.now(),
    sources: [],
  };
  projects.push(project);
  saveAll(projects);
  return project;
}

export function renameProject(id: string, name: string): void {
  const projects = loadAll();
  const p = projects.find((x) => x.id === id);
  if (p) {
    p.name = name.trim();
    saveAll(projects);
  }
}

export function deleteProject(id: string): void {
  const projects = loadAll().filter((p) => p.id !== id);
  saveAll(projects);
}

export function addSourceToProject(projectId: string, src: VerifiedSource): SavedSource {
  const projects = loadAll();
  const p = projects.find((x) => x.id === projectId);
  if (!p) throw new Error('Project not found');

  // Avoid duplicates by DOI or title
  const exists = p.sources.find(
    (s) => (s.doi && src.doi && s.doi === src.doi) || s.title === src.title
  );
  if (exists) return exists;

  const saved: SavedSource = { ...src, savedAt: Date.now(), notes: '', aiSummary: null };
  p.sources.push(saved);
  saveAll(projects);
  return saved;
}

export function updateSourceNotes(projectId: string, sourceId: string, notes: string): void {
  const projects = loadAll();
  const p = projects.find((x) => x.id === projectId);
  const s = p?.sources.find((x) => x.id === sourceId);
  if (s) {
    s.notes = notes;
    saveAll(projects);
  }
}

export function setSourceAiSummary(projectId: string, sourceId: string, summary: string): void {
  const projects = loadAll();
  const p = projects.find((x) => x.id === projectId);
  const s = p?.sources.find((x) => x.id === sourceId);
  if (s) {
    s.aiSummary = summary;
    saveAll(projects);
  }
}

export function removeSourceFromProject(projectId: string, sourceId: string): void {
  const projects = loadAll();
  const p = projects.find((x) => x.id === projectId);
  if (p) {
    p.sources = p.sources.filter((s) => s.id !== sourceId);
    saveAll(projects);
  }
}
