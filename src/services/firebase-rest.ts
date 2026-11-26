import Constants from 'expo-constants';

import type { Rum, RumInput } from '@/types/rum';

const configuredUrl =
  process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL ??
  (Constants.expoConfig?.extra?.firebaseDatabaseUrl as string | undefined);

const databaseUrl = configuredUrl?.replace(/\/$/, '');

function requireDatabaseUrl() {
  if (!databaseUrl) {
    throw new Error('Configurez EXPO_PUBLIC_FIREBASE_DATABASE_URL avec l’URL de Realtime Database.');
  }
  return databaseUrl;
}

async function request(path: string, options: RequestInit = {}) {
  const response = await fetch(`${requireDatabaseUrl()}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Firebase: erreur HTTP ${response.status}`);
  }

  return response.json();
}

export async function getRums(): Promise<Rum[]> {
  const data = await request('/rums.json');
  if (!data) return [];

  return Object.entries(data as Record<string, Omit<Rum, 'id'>>)
    .map(([id, rum]) => ({ ...rum, id }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getRum(id: string): Promise<Rum | null> {
  const data = await request(`/rums/${encodeURIComponent(id)}.json`);
  return data ? ({ ...data, id } as Rum) : null;
}

export async function addRum(input: RumInput): Promise<Rum> {
  const body = { ...input, updatedAt: Date.now() };
  const data = (await request('/rums.json', {
    method: 'POST',
    body: JSON.stringify(body),
  })) as { name: string }; 
  return { ...body, id: data.name };
}

export async function updateRum(id: string, input: RumInput): Promise<Rum> {
  const body = { ...input, updatedAt: Date.now() };
  await request(`/rums/${encodeURIComponent(id)}.json`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
  return { ...body, id };
}

export async function deleteRum(id: string): Promise<void> {
  await request(`/rums/${encodeURIComponent(id)}.json`, { method: 'DELETE' });
}
