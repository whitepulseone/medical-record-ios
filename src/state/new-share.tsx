import { randomUUID } from 'expo-crypto';
import { createContext, use, useRef, useState, type ReactNode } from 'react';

import type { Clinic } from '@/data/types';

interface NewShareDraft {
  /** A pre-visit package sends chosen records and a concern, instead of sharing for a while. */
  isPackage: boolean;
  clinics: Clinic[];
  clinic: Clinic;
  setClinic: (clinic: Clinic) => void;
  /** Null means all released records. */
  recordIds: string[] | null;
  setRecordIds: (ids: string[] | null) => void;
  /**
   * The key for sending a package with these contents. A retry of the same package reuses it, so the server
   * can't save it twice. Changed contents get a new key, because the server answers a known key with the
   * package it already has, without comparing.
   */
  packageKeyFor: (contents: string) => string;
}

const NewShareContext = createContext<NewShareDraft | null>(null);

interface ProviderProps {
  isPackage: boolean;
  clinics: Clinic[];
  /** Starts with only this record chosen, instead of all of them. */
  recordId?: string;
  children: ReactNode;
}

/** The choices made across the pages of the new share sheet. They are dropped when it closes. */
export function NewShareProvider({ isPackage, clinics: available, recordId, children }: ProviderProps) {
  // Fixed when the sheet opens. Otherwise the chosen clinic would leave the list the moment it is shared with.
  const [clinics] = useState(available);
  const [clinic, setClinic] = useState(available[0]);
  const lastPackage = useRef<{ contents: string; key: string } | null>(null);
  const packageKeyFor = (contents: string) => {
    if (lastPackage.current?.contents !== contents) lastPackage.current = { contents, key: randomUUID() };
    return lastPackage.current.key;
  };
  // A package always names its records, so it starts with none chosen instead of all.
  const [recordIds, setRecordIds] = useState<string[] | null>(recordId ? [recordId] : isPackage ? [] : null);
  return (
    <NewShareContext value={{ isPackage, clinics, clinic, setClinic, recordIds, setRecordIds, packageKeyFor }}>
      {children}
    </NewShareContext>
  );
}

export function useNewShare() {
  const draft = use(NewShareContext);
  if (!draft) throw new Error('useNewShare must be used inside NewShareProvider');
  return draft;
}
