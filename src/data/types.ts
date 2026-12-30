import type { DocumentKind } from './document-kinds';

/** `document` is any upload that is neither a prescription nor a lab report, such as a discharge summary. */
export type EntryType = 'visit' | 'prescription' | 'lab' | 'document';
export type EntryStatus = 'signed' | 'amended' | 'patientUpload' | 'pendingReview' | 'verified';

export interface Clinic {
  id: string;
  name: string;
  city: string;
}

export interface Patient {
  id: string;
  name: string;
  /** The server doesn't send these two yet. */
  dob?: string;
  phone?: string;
}

/** Whether this person can use the app yet. */
export interface Account {
  name: string;
  email?: string;
  /** Null until they create their profile or use a clinic's code. */
  patientId: string | null;
  /** The version of the Terms of Use and Privacy Policy to accept. */
  termsVersion: string;
  termsAccepted: boolean;
}

export interface NewPatient {
  name: string;
  /** Null when the patient doesn't know their date of birth. */
  dob: string | null;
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

/** What a patient can ask the privacy team for. */
export type PrivacyRequestType = 'correction' | 'access' | 'restriction' | 'deletion';

/** The two groups a patient's own upload can be moved between, when the wrong one was chosen. */
export type FileGroup = 'prescription' | 'lab-report';

/** The uploaded photo or PDF behind a record. */
export interface EntryFile {
  documentId: string;
  /** Still being checked for viruses, or refused by that check, until it is `available`. */
  state: 'available' | 'checking' | 'rejected';
  /** The group it is in, when the patient may move it to the other one. */
  movableFrom?: FileGroup;
}

/** How to show a file: where to load it from, and what it is. */
export interface DocumentView {
  contentType: string;
  /** A bundled image (sample data), or an address with the headers it needs. */
  source: number | { uri: string; headers: Record<string, string> };
}

export interface Entry {
  id: string;
  type: EntryType;
  status: EntryStatus;
  title: string;
  summary: string;
  /** When the care happened. The timeline is ordered by this, not by upload date. Null when nobody recorded it. */
  clinicalDate: string | null;
  uploadedAt?: string;
  clinic?: Clinic;
  author?: string;
  fileName?: string;
  file?: EntryFile;
  /** For a file: which kind of document it is. Its name is shown in the app's language instead of `title`. */
  documentKind?: DocumentKind;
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

/** One measurement on one day. */
export interface Point {
  date: string;
  value: number;
  /** Checked by a clinician, rather than typed in by the patient or read from an unchecked report. */
  verified?: boolean;
}

export interface BloodPressure {
  date: string;
  systolic: number;
  diastolic: number;
}

export interface HealthSummary {
  /** The next visit: a booked appointment, or else the review date the doctor wrote at the last visit. */
  followUp?: {
    date: string;
    /** The full date and time of a booked appointment. */
    at?: string;
    reason?: string;
    doctor?: string;
    clinicName?: string;
  };
  readings?: Readings;
  /** Checked by a doctor and not stopped. */
  medicines: Medicine[];
  /** The first current medicine, and the days it was ticked as taken. Today is worked out when shown. */
  adherence?: { medicineKey: string; takenDates: string[] };
  /** When the first current medicine was prescribed. The blood pressure chart starts there. */
  treatmentStart?: string;
  /** Every blood pressure reading, oldest first. */
  bloodPressure: BloodPressure[];
  /** The newest value of each measurement, by code such as "ldl" or "hba1c". */
  latest: Partial<Record<string, Point>>;
}

/** How far back the health trends go. */
export type ChartRange = '1m' | '3m' | '6m' | '1y' | 'all';

export interface Trends {
  /** By measurement code, oldest first. */
  points: Partial<Record<string, Point[]>>;
  /** The healthy range of each code, where there is one. */
  reference: Partial<Record<string, { min?: number; max?: number }>>;
}

/** Measurements a patient can enter at home. */
export type ReadingCode = 'bp' | 'hr' | 'weight' | 'fbs';

export interface HomeReading {
  id: string;
  code: ReadingCode;
  value: number;
  /** The bottom number of a blood pressure. */
  value2?: number;
  takenAt: string;
}

export type NewReading = Omit<HomeReading, 'id'>;

export interface Share {
  id: string;
  clinic: Clinic;
  purpose: string;
  createdAt: string;
  expiresAt: string;
  revokedAt?: string;
  status: 'active' | 'expired' | 'revoked';
  /** Sent before a visit, with what the patient wants to discuss. */
  isPackage?: boolean;
  recordCount?: number;
}

/** Sends chosen records and a concern to a clinic before a visit. */
export interface NewPackage {
  clinicId: string;
  recordIds: string[];
  concern: string;
  /** The same for every try from one sheet, so a retry after a dropped connection can't send a second package. */
  idempotencyKey: string;
}

type AccessStatus = 'invited' | 'active' | 'expired' | 'revoked';

/** A trusted adult the patient lets see their records. */
export interface FamilyAccess {
  id: string;
  email: string;
  name?: string;
  canUpload: boolean;
  status: AccessStatus;
  expiresAt: string;
}

/** Someone who lets this patient see their records. */
export interface FamilyInvite extends FamilyAccess {
  patientName: string;
  /** Whose records they may see, once the invite is accepted. */
  patientId: string;
}

/** A doctor without a Medifo account, who reviews chosen records with a one-time code. */
export interface DoctorInvite {
  id: string;
  name: string;
  email: string;
  recordCount: number;
  status: AccessStatus;
  expiresAt: string;
}

export interface NewDoctorInvite {
  name: string;
  email: string;
  recordIds: string[];
}

export interface Appointment {
  id: string;
  clinicName: string;
  doctor?: string;
  /** Set once the clinic books it. */
  start: string | null;
  /** The day the patient asked for. */
  preferredDate: string | null;
  reason: string;
  status: 'requested' | 'booked' | 'checked-in' | 'completed' | 'cancelled' | 'no-show';
}

export interface NewAppointmentRequest {
  clinicId: string;
  preferredDate: string;
  reason: string;
}

export interface ReminderSettings {
  reminders: boolean;
  /** Besides the app. Messages never include medical details. */
  channel: 'none' | 'sms' | 'email';
}

/** Something that happened, as facts. The app writes the sentence, so it is always in the patient's language. */
export type AppNotification = { id: string; at: string; read: boolean } & (
  | { kind: 'waitingReview' | 'verified'; recordId: string }
  | { kind: 'recordAdded'; recordId: string; recordType: EntryType; clinic: Clinic }
  | { kind: 'followUp'; doctor: string; date: string }
  | { kind: 'shareEnded'; clinic: Clinic }
  | { kind: 'update'; update: UpdateKind; recordId?: string }
);

/** News from the server that comes without details, such as which clinic it was. */
export type UpdateKind =
  | 'documentAdded'
  | 'documentRejected'
  | 'recordAdded'
  | 'recordAmended'
  | 'reportAdded'
  | 'reportCorrected'
  | 'appointmentConfirmed'
  | 'appointmentCancelled'
  | 'appointmentReminder'
  | 'exportReady'
  | 'requestDecided'
  | 'familyAccepted'
  | 'familyEnded'
  | 'doctorOpened'
  | 'accountLinked'
  /** Anything newer than this app. */
  | 'other';

export type DocumentType = DocumentKind;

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
  /** The date printed on the document, or null when the patient doesn't know it. */
  date: string | null;
  file: DocumentFile;
}

export type ExportSection = EntryType | 'upload';

export interface ExportRequest {
  sections: ExportSection[];
  /** How far back to go, or null for everything. */
  months: number | null;
}

/** A PDF of the patient's records. */
export interface ExportFile {
  id: string;
  status: 'preparing' | 'ready' | 'failed';
  createdAt: string;
}

export interface NewShare {
  clinicId: string;
  /** How long the clinic has access. */
  days: number;
  purpose: string;
  /** Records to share, or null for all released records. */
  recordIds: string[] | null;
}
