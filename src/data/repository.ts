import {
  clinics,
  entries as sampleEntries,
  healthSummary,
  notifications as sampleNotifications,
  patient,
  shares as sampleShares,
} from './sample';
import type {
  AppNotification,
  Clinic,
  DocumentUpload,
  Entry,
  ExportRequest,
  HealthSummary,
  NewShare,
  Patient,
  Share,
} from './types';

/**
 * Everything the screens can ask for. Screens never call an API directly.
 * When the server refuses or fails, throw an `ApiError`, so the screens can show the right message.
 * To connect the real backend, write a second object with these functions and export it as `repository`.
 */
export interface Repository {
  getPatient(): Promise<Patient>;
  getHealthSummary(): Promise<HealthSummary>;
  getTimeline(): Promise<Entry[]>;
  /** Null when the record doesn't exist, is withdrawn, or this patient may not see it (403 or 404). */
  getRecord(id: string): Promise<Entry | null>;
  /** Records the patient may share: everything except uploads still waiting for a check. */
  getShareableRecords(): Promise<Entry[]>;
  /**
   * Sends a document and waits until it is on the timeline. `onStep` is called as each step starts:
   * 0 uploading, 1 checking the file, 2 reading or saving it. Aborting `signal` cancels the upload.
   */
  uploadDocument(
    upload: DocumentUpload,
    options: { signal: AbortSignal; onStep: (step: number) => void },
  ): Promise<void>;
  getClinics(): Promise<Clinic[]>;
  /** Active shares first, then the newest. */
  getShares(): Promise<Share[]>;
  createShare(input: NewShare): Promise<void>;
  revokeShare(id: string): Promise<void>;
  /** Newest first. */
  getNotifications(): Promise<AppNotification[]>;
  markNotificationsRead(ids: string[]): Promise<void>;
  /** Asks for a PDF. The server makes it in the background. */
  createExport(request: ExportRequest): Promise<void>;
  requestCorrection(details: string): Promise<void>;
}

const DAY_MS = 24 * 60 * 60 * 1000;

// Changes last until the app restarts.
let entries = sampleEntries;
let shares = sampleShares;
let notifications = sampleNotifications;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const byClinicalDate = (a: Entry, b: Entry) => b.clinicalDate.localeCompare(a.clinicalDate);

function withCurrentStatus(share: Share): Share {
  const ended = share.status === 'active' && new Date(share.expiresAt) <= new Date();
  return ended ? { ...share, status: 'expired' } : share;
}

const sampleRepository: Repository = {
  getPatient: async () => patient,
  getHealthSummary: async () => healthSummary,
  getTimeline: async () => [...entries].sort(byClinicalDate),
  getRecord: async (id) => entries.find((entry) => entry.id === id) ?? null,
  getShareableRecords: async () =>
    entries.filter((entry) => entry.status !== 'pendingReview').sort(byClinicalDate),
  uploadDocument: async ({ type, date, file }, { signal, onStep }) => {
    for (const step of [0, 1, 2]) {
      onStep(step);
      await wait(1500);
      signal.throwIfAborted();
    }
    const now = new Date().toISOString();
    const id = `E-${now}`;
    entries = [
      ...entries,
      {
        id,
        type,
        // Only prescriptions are checked by a doctor.
        status: type === 'prescription' ? 'pendingReview' : 'patientUpload',
        title: type === 'prescription' ? 'Prescription' : 'Lab report',
        summary: '',
        clinicalDate: date,
        uploadedAt: now,
        fileName: file.name,
      },
    ];
    if (type === 'prescription') {
      notifications = [
        { id: `N-${now}`, kind: 'waitingReview', recordId: id, at: now, read: false },
        ...notifications,
      ];
    }
  },
  getClinics: async () => clinics,
  getShares: async () => {
    const rank = (share: Share) => (share.status === 'active' ? 0 : 1);
    return shares
      .map(withCurrentStatus)
      .sort((a, b) => rank(a) - rank(b) || b.createdAt.localeCompare(a.createdAt));
  },
  // The sample data has no clinic side, so `recordIds` is not kept.
  createShare: async ({ clinicId, days, purpose }) => {
    const clinic = clinics.find((c) => c.id === clinicId);
    if (!clinic) throw new Error(`Unknown clinic: ${clinicId}`);
    const now = Date.now();
    shares = [
      {
        id: `SH-${now}`,
        clinic,
        purpose,
        createdAt: new Date(now).toISOString(),
        expiresAt: new Date(now + days * DAY_MS).toISOString(),
        status: 'active',
      },
      ...shares,
    ];
  },
  revokeShare: async (id) => {
    shares = shares.map((share) =>
      share.id === id ? { ...share, status: 'revoked', revokedAt: new Date().toISOString() } : share,
    );
  },
  getNotifications: async () => notifications,
  markNotificationsRead: async (ids) => {
    notifications = notifications.map((item) => (ids.includes(item.id) ? { ...item, read: true } : item));
  },
  // Nothing to do without a server.
  createExport: async () => {},
  requestCorrection: async () => {},
};

export const repository: Repository = sampleRepository;
