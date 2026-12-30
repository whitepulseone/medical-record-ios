// What the API gateway sends, limited to the fields this app reads.
// The source is the medical-record repo: apps/*-service/src, and apps/web/src/data/live.ts for how the web app reads it.

export interface ApiMe {
  name: string;
  email?: string;
  patientId: string | null;
  legal: { currentVersion: string; acceptedVersion: string | null };
}

export interface ApiClinic {
  id: string;
  name: string;
  city?: string;
}

interface ApiEncounter {
  type: 'encounter';
  id: string;
  kind: 'visit' | 'lab-result';
  status: 'draft' | 'signed' | 'amended';
  clinicId: string;
  clinicalDate: string | null;
  authorName: string;
  content?: { visitReason: string; note: string };
  versions: { signedAt: string; signedByName: string; reason?: string; content: { note: string } }[];
}

export type MedicineField = 'medicine' | 'strength' | 'dose' | 'route' | 'frequency' | 'duration';

/** A prescription that a doctor has checked. Patients don't get unchecked ones. */
interface ApiTranscription {
  type: 'transcription';
  id: string;
  status: string;
  documentId: string;
  clinicalDate: string | null;
  uploadedBy: 'patient' | 'clinic';
  createdAt: string;
  reviewed: {
    clinicId: string;
    verifiedByName: string;
    items: { fields: Record<MedicineField, { value: string | null }> }[];
  } | null;
}

interface ApiReport {
  type: 'report';
  id: string;
  clinicId: string;
  title: string;
  facility: string;
  clinicalDate: string | null;
  documentId: string;
  correctionNotice?: string;
}

interface ApiDocument {
  type: 'document';
  id: string;
  clinicId: string | null;
  uploaderType: 'patient' | 'clinic';
  category: 'prescription' | 'lab-report' | 'other';
  /** Which kind of document, such as "discharge-summary". Missing on files filed before kinds existed. */
  docType?: string | null;
  clinicalDate: string | null;
  createdAt: string;
  fileName: string | null;
  contentType?: string;
  status: DocumentStatus;
}

export type DocumentStatus = 'awaiting_upload' | 'scanning' | 'available' | 'rejected';

export type ApiTimelineItem = ApiEncounter | ApiTranscription | ApiReport | ApiDocument;

export interface ApiSummary {
  medicines: ({
    key: string;
    status: 'current' | 'stopped' | 'uncertain' | 'unreviewed';
    /** Days in the last week the patient ticked it as taken. */
    takenDates?: string[];
    source?: { documentDate: string | null };
  } & Record<MedicineField, string | null>)[];
  nextReview: { date: string; clinicId: string; with?: string } | null;
}

export interface ApiObservation {
  code: string;
  value: number;
  value2?: number;
  date: string | null;
  verified?: boolean;
}

/**
 * Measurements over time. The hosted server (medical-record's main branch) groups them per code; older
 * versions send one flat list. Both are oldest first.
 */
export interface ApiObservations {
  codes?: { code: string; latest?: Omit<ApiObservation, 'code'> | null; points: Omit<ApiObservation, 'code'>[] }[];
  series?: ApiObservation[];
  reference?: Record<string, { ref?: { min?: number; max?: number } }>;
}

export interface ApiHomeReading {
  id: string;
  code: string;
  value: number;
  value2?: number;
  takenAt: string;
}

export interface ApiAppointment {
  id: string;
  clinicName: string;
  clinicianName: string | null;
  start: string | null;
  reason: string;
  status: string;
}

export interface ApiGrant {
  id: string;
  clinicId: string;
  clinicName?: string;
  clinicCity?: string;
  purpose: string;
  createdAt: string;
  expiresAt: string;
  revokedAt?: string;
  status: 'active' | 'expired' | 'revoked';
  isPackage?: boolean;
  itemCount?: number;
}

type ApiAccessStatus = 'invited' | 'active' | 'expired' | 'revoked';

export interface ApiDelegation {
  id: string;
  delegateEmail: string;
  delegateName?: string;
  actions: ('view' | 'upload')[];
  status: ApiAccessStatus;
  expiresAt: string;
  patientName?: string;
  /** Set on delegations to the signed-in patient: whose records they may see. */
  patientId?: string;
}

export interface ApiExternalInvite {
  id: string;
  name: string;
  email: string;
  itemCount: number;
  status: ApiAccessStatus;
  expiresAt: string;
}

export interface ApiFullAppointment extends ApiAppointment {
  preferredDate: string | null;
}

export interface ApiReminderSettings {
  reminders: boolean;
  channel: 'none' | 'sms' | 'email';
}

export interface ApiNotification {
  id: string;
  title: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}

export interface ApiExport {
  id: string;
  status: 'queued' | 'ready' | 'failed';
  createdAt: string;
}

export interface ApiUploadSession {
  documentId: string;
  status: DocumentStatus;
  /** Missing when the file has already arrived. */
  uploadUrl?: string;
  headers?: Record<string, string>;
}

/** Points at one record when sharing or exporting. */
export interface ApiItem {
  type: ApiTimelineItem['type'];
  id: string;
}
