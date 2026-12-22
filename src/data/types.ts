export type EntryType = 'visit' | 'prescription' | 'lab';
export type EntryStatus = 'signed' | 'amended' | 'patientUpload' | 'pendingReview' | 'verified';

export interface Clinic {
  id: string;
  name: string;
  city: string;
}

export interface Patient {
  id: string;
  name: string;
  dob: string;
  phone: string;
}

export interface EntryVersion {
  text: string;
  at: string;
  by: string;
  reason?: string;
}

export interface Medicine {
  id: string;
  name: string;
  strength: string;
  /** The rest is as the clinic wrote it, such as "1 tablet", "Once daily" and "90 days". */
  frequency: string;
  dose?: string;
  duration?: string;
}

export interface Entry {
  id: string;
  type: EntryType;
  status: EntryStatus;
  title: string;
  summary: string;
  /** When the care happened. The timeline is ordered by this, not by upload date. */
  clinicalDate: string;
  uploadedAt?: string;
  clinic?: Clinic;
  author?: string;
  fileName?: string;
  /** Checked by a doctor. */
  medicines?: Medicine[];
  /** Oldest first. */
  versions?: EntryVersion[];
}

/** Measurements taken together on one day. */
export interface Readings {
  date: string;
  systolic: number;
  diastolic: number;
  /** Beats per minute. */
  pulse?: number;
  weightKg?: number;
}

export interface HealthSummary {
  /** The next visit, if one is booked. */
  followUp?: { date: string; reason: string; clinic: Clinic };
  readings?: Readings;
  medicines: Medicine[];
}

export interface Share {
  id: string;
  clinic: Clinic;
  purpose: string;
  createdAt: string;
  expiresAt: string;
  revokedAt?: string;
  status: 'active' | 'expired' | 'revoked';
}

/** Something that happened, as facts. The app writes the sentence, so it is always in the patient's language. */
export type AppNotification = { id: string; at: string; read: boolean } & (
  | { kind: 'waitingReview' | 'verified'; recordId: string }
  | { kind: 'recordAdded'; recordId: string; recordType: EntryType; clinic: Clinic }
  | { kind: 'followUp'; doctor: string; date: string }
  | { kind: 'shareEnded'; clinic: Clinic }
);

export type DocumentType = Exclude<EntryType, 'visit'>;

export interface DocumentFile {
  /** Where the file is on this phone. */
  uri: string;
  name: string;
  mimeType: string;
  /** In bytes. */
  size?: number;
}

export interface DocumentUpload {
  type: DocumentType;
  /** The date printed on the document. */
  date: string;
  file: DocumentFile;
}

export type ExportSection = EntryType | 'upload';

export interface ExportRequest {
  sections: ExportSection[];
  /** How far back to go, or null for everything. */
  months: number | null;
}

export interface NewShare {
  clinicId: string;
  /** How long the clinic has access. */
  days: number;
  purpose: string;
  /** Records to share, or null for all released records. */
  recordIds: string[] | null;
}
