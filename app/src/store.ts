import { create } from 'zustand';
interface UI { toast: { msg: string; kind: 'ok' | 'err' } | null; show: (msg: string, kind?: 'ok' | 'err') => void }
let timer: number | undefined;
export const useUI = create<UI>(set => ({
  toast: null,
  show: (msg, kind = 'ok') => { set({ toast: { msg, kind } }); window.clearTimeout(timer); timer = window.setTimeout(() => set({ toast: null }), 3500); }
}));

export interface Account { name: string | null; email: string | null; photo: string | null }
export type SyncState = 'off' | 'signing-in' | 'syncing' | 'synced' | 'error';
interface Cloud {
  account: Account | null; sync: SyncState;
  /** false until Firebase has said whether someone is signed in */
  authReady: boolean;
  /** bumped when data arrives from another device, so pages reload it */
  dataVersion: number;
}
export const useCloud = create<Cloud>(() => ({ account: null, sync: 'off', dataVersion: 0, authReady: false }));
