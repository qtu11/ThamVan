import { createContext, useContext } from 'react';
import type { Translate } from '@/lib/locale-copy';
import type { Fix, LocationProblem } from './useDeviceLocation';
import type { Profile, Place } from '@/lib/journey';
export type PassOrderSummary = {
  id: string;
  pass_code: 'wanderer' | 'crew';
  amount_usd: number;
  status: 'pending' | 'active' | 'cancelled';
  created_at: string;
};
export type Account = {
  id: string;
  email: string;
  admin?: boolean;
  stored?: boolean;
  orders?: PassOrderSummary[];
  profile?: Profile;
};
export type MascotQuestion = {
  text: string;
  progress?: string;
};
type Session = {
  titles: import('@/lib/site-copy').PageText;
  user: Profile;
  text: (section: string, key: string, fallback: string) => string;
  refreshContent: () => void;
  update: (change: Partial<Profile>) => void;
  catalog: Place[];
  account: Account | null;
  t: Translate;
  go: (page: string, search?: string) => void;
  page: string;
  spot: Fix | undefined;
  tracking: boolean;
  locationRequest: number;
  problem: LocationProblem | undefined;
  clearLocation: () => void;
  locate: () => void;
  show: (id: string) => void;
  notice: (msg: string) => void;
  login: () => void;
  replay: () => void;
  start: (step: number) => void;
  dress: () => void;
  askGuide: () => void;
  save: (id: string) => void;
  toggleDone: (id: string, source?: 'map' | 'journey' | 'detail' | 'quest') => void;
  recordOrder: (order: PassOrderSummary) => void;
  setMascotQuestion: (value: MascotQuestion | null) => void;
  add: (id: string) => void;
  back: () => void;
  logout: () => Promise<void>;
  sync: string;
};
export const Context = createContext<Session | null>(null);
export function useTrip() {
  const ctx = useContext(Context);
  if (!ctx) throw Error('Missing travel context');
  return ctx;
}
export async function post(path: string, data: unknown, signal?: AbortSignal) {
  const res = await fetch('/api/' + path, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw Object.assign(new Error(String(res.status)), { code: body?.error });
  }
  return res.json();
}
