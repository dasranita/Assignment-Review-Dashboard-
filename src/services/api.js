// A tiny mock API backed by localStorage.
// It is async and adds a small delay so the UI exercises real loading/error states,
// and it can be swapped for real fetch() calls later without touching components.

import { createSeedData } from '../data/seed';

export const STORAGE_KEY = 'ard:data:v1';
const LATENCY_MS = 450;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isValidData(data) {
  return (
    data &&
    Array.isArray(data.users) &&
    Array.isArray(data.assignments) &&
    data.submissions !== null &&
    typeof data.submissions === 'object'
  );
}

/** Load all app data. Seeds localStorage on first run. Throws on corrupt data. */
export async function fetchAppData({ latency = LATENCY_MS } = {}) {
  await wait(latency);
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = createSeedData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Saved data is corrupted and could not be read.');
  }
  if (!isValidData(parsed)) {
    throw new Error('Saved data has an unexpected format.');
  }
  return parsed;
}

/** Persist the full data snapshot. Returns false if storage is unavailable/full. */
export function saveAppData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/** Wipe saved data and return a fresh seed. */
export async function resetAppData({ latency = LATENCY_MS } = {}) {
  await wait(latency);
  const seed = createSeedData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}
