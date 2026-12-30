import { create } from 'zustand';

import { queryClient } from './query-client';

/** A family member whose records the signed-in patient is viewing, with their permission. */
export interface ActingFor {
  patientId: string;
  name: string;
  /** They allowed uploads for them, as well as viewing. */
  canUpload: boolean;
}

/**
 * Who the screens show records for: the family member being viewed, or null for the patient's own.
 * Kept in memory only, like the website, so the app always opens on the patient's own records.
 */
export const useActing = create<{ person: ActingFor | null }>()(() => ({ person: null }));

export const actingFor = () => useActing.getState().person;

/** Switches every screen to a family member's records, or back to the patient's own with null. */
export function setActingFor(person: ActingFor | null) {
  useActing.setState({ person });
  // Nothing loaded for one person may show for the other. The account itself stays.
  queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== 'account' });
}
