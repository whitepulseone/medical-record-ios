import type { EntryType } from './types';

/**
 * The kinds of document a patient can upload, the same list as the web app's (apps/web/src/data/docTypes.ts
 * in the medical-record repo). The server files each kind under one of three categories: only prescriptions
 * are checked by a doctor, and only prescriptions and lab reports are read automatically.
 */
export const documentKinds = {
  prescription: { group: 'medication', category: 'prescription' },
  'medicine-leaflet': { group: 'medication', category: 'other' },
  'lab-report': { group: 'tests', category: 'lab-report' },
  pathology: { group: 'tests', category: 'other' },
  imaging: { group: 'tests', category: 'other' },
  'admission-note': { group: 'clinical', category: 'other' },
  'progress-note': { group: 'clinical', category: 'other' },
  'nursing-therapy': { group: 'clinical', category: 'other' },
  'referral-letter': { group: 'clinical', category: 'other' },
  'procedure-report': { group: 'clinical', category: 'other' },
  'discharge-summary': { group: 'clinical', category: 'other' },
  consent: { group: 'admin', category: 'other' },
  authorization: { group: 'admin', category: 'other' },
  billing: { group: 'admin', category: 'other' },
  'hospital-record': { group: 'records', category: 'other' },
  'personal-record': { group: 'records', category: 'other' },
  other: { group: 'other', category: 'other' },
} as const satisfies Record<string, { group: DocumentGroup; category: DocumentCategory }>;

export type DocumentKind = keyof typeof documentKinds;
export type DocumentCategory = 'prescription' | 'lab-report' | 'other';
export type DocumentGroup = 'medication' | 'tests' | 'clinical' | 'admin' | 'records' | 'other';

export const documentGroups: DocumentGroup[] = ['medication', 'tests', 'clinical', 'admin', 'records', 'other'];

/** One tap away on the Upload tab. Every other kind is behind "Other document type". */
export const quickKinds: DocumentKind[] = ['prescription', 'lab-report'];

const ids = Object.keys(documentKinds) as DocumentKind[];

export const kindsIn = (group: DocumentGroup) =>
  ids.filter((kind) => documentKinds[kind].group === group && !quickKinds.includes(kind));

export const categoryOf = (kind: DocumentKind) => documentKinds[kind].category;

/** Where a document of this kind goes on the timeline. */
export function entryTypeOf(kind: DocumentKind): EntryType {
  const category = categoryOf(kind);
  return category === 'prescription' ? 'prescription' : category === 'lab-report' ? 'lab' : 'document';
}

/** The kind a server sends, or a guess from the category for files filed before kinds existed. */
export function kindOf(kind: string | null | undefined, category: DocumentCategory): DocumentKind {
  if (kind && kind in documentKinds) return kind as DocumentKind;
  return category === 'prescription' ? 'prescription' : category === 'lab-report' ? 'lab-report' : 'other';
}
