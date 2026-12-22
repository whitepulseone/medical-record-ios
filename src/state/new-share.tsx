import { createContext, use, useState, type ReactNode } from 'react';

import type { Clinic } from '@/data/types';

interface NewShareDraft {
  clinics: Clinic[];
  clinic: Clinic;
  setClinic: (clinic: Clinic) => void;
  /** Null means all released records. */
  recordIds: string[] | null;
  setRecordIds: (ids: string[] | null) => void;
}

const NewShareContext = createContext<NewShareDraft | null>(null);

interface ProviderProps {
  clinics: Clinic[];
  /** Starts with only this record chosen, instead of all of them. */
  recordId?: string;
  children: ReactNode;
}

/** The choices made across the pages of the new share sheet. They are dropped when it closes. */
export function NewShareProvider({ clinics: available, recordId, children }: ProviderProps) {
  // Fixed when the sheet opens. Otherwise the chosen clinic would leave the list the moment it is shared with.
  const [clinics] = useState(available);
  const [clinic, setClinic] = useState(available[0]);
  const [recordIds, setRecordIds] = useState(recordId ? [recordId] : null);
  return (
    <NewShareContext value={{ clinics, clinic, setClinic, recordIds, setRecordIds }}>{children}</NewShareContext>
  );
}

export function useNewShare() {
  const draft = use(NewShareContext);
  if (!draft) throw new Error('useNewShare must be used inside NewShareProvider');
  return draft;
}
