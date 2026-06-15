import type { ApplicationData } from './types';

const STORAGE_KEY = 'loan_app_submissions';

export async function saveApplication(app: ApplicationData): Promise<void> {
  const stored = localStorage.getItem(STORAGE_KEY);
  const submissions = stored ? JSON.parse(stored) as Record<string, ApplicationData> : {};
  submissions[app.sessionId] = app;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
}

export async function loadApplication(sessionId: string): Promise<ApplicationData | null> {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;
  const submissions = JSON.parse(stored) as Record<string, ApplicationData>;
  return submissions[sessionId] || null;
}
