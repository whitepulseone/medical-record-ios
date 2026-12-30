import { apiRepository } from './api-repository';
import { isUpcoming } from '@/utils/appointments';
import { toDay } from '@/utils/dates';
import { rangeStart } from '@/utils/health';

import { categoryOf, entryTypeOf } from './document-kinds';
import { actingFor } from './acting';
import { isDemo } from './demo';
import {
  clinics,
  entries as sampleEntries,
  familyEntries,
  familyInvite,
  familyPatient,
  familySummary,
  healthSummary,
  notifications as sampleNotifications,
  patient,
  shares as sampleShares,
  trends as sampleTrends,
} from './sample';
import type {
  Account,
  AppNotification,
  Appointment,
  ChartRange,
  Clinic,
  DoctorInvite,
  DocumentFile,
  DocumentUpload,
  DocumentView,
  Entry,
  ExportFile,
  ExportRequest,
  FamilyAccess,
  FamilyInvite,
  FileGroup,
  HealthSummary,
  HomeReading,
  NewAppointmentRequest,
  NewDoctorInvite,
  NewPackage,
  NewPatient,
  NewReading,
  NewShare,
  Patient,
  PrivacyRequestType,
  ReminderSettings,
  Share,
  Trends,
} from './types';

/**
 * Everything the screens can ask for. Screens never call an API directly.
 * When the server refuses or fails, throw an `ApiError`, so the screens can show the right message.
 * `api-repository.ts` talks to the real backend. The one in this file runs on sample data, for the demo account.
 */
export interface Repository {
  getAccount(): Promise<Account>;
  acceptTerms(version: string): Promise<void>;
  createPatient(patient: NewPatient): Promise<void>;
  /** Links the account to the record a clinic already made. Only possible before `createPatient`. */
  claimPatient(code: string): Promise<void>;
  getPatient(): Promise<Patient>;
  getHealthSummary(): Promise<HealthSummary>;
  /** Measurements over time, for the trend charts. */
  getTrends(range: ChartRange): Promise<Trends>;
  /** The patient's own measurements, newest first. */
  getHomeReadings(): Promise<HomeReading[]>;
  addReading(reading: NewReading): Promise<void>;
  /** Removes one entered by mistake. */
  removeReading(id: string): Promise<void>;
  /** Ticks or unticks today for a medicine, by its key in `HealthSummary.medicines`. */
  setMedicineTaken(medicineKey: string, taken: boolean): Promise<void>;
  getTimeline(): Promise<Entry[]>;
  /** Null when the record doesn't exist, is withdrawn, or this patient may not see it (403 or 404). */
  getRecord(id: string): Promise<Entry | null>;
  /** How to show the photo or PDF behind a record (`Entry.file`). */
  getDocumentFile(documentId: string): Promise<DocumentView>;
  /** Moves the patient's own upload to the other group. Refused once a doctor has checked it. */
  moveDocument(documentId: string, to: FileGroup): Promise<void>;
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
  /** When this same file was uploaded before, or null. Never fails: a server that can't tell says null. */
  findDuplicate(file: DocumentFile): Promise<string | null>;
  getClinics(): Promise<Clinic[]>;
  /** Active shares first, then the newest. */
  getShares(): Promise<Share[]>;
  createShare(input: NewShare): Promise<void>;
  createPackage(input: NewPackage): Promise<void>;
  /** People the patient lets see their records, and people who let the patient see theirs. */
  getFamily(): Promise<{ outgoing: FamilyAccess[]; incoming: FamilyInvite[] }>;
  /** Throws an `ApiError` with status 403 until a clinic has checked the patient's identity. */
  inviteFamily(input: { email: string; canUpload: boolean }): Promise<void>;
  /** Ends family access, given or received. */
  stopFamily(id: string): Promise<void>;
  acceptFamily(id: string): Promise<void>;
  getDoctorInvites(): Promise<DoctorInvite[]>;
  /** Resolves to the one-time code the patient gives the doctor. It can't be shown again. */
  inviteDoctor(input: NewDoctorInvite): Promise<string>;
  stopDoctorInvite(id: string): Promise<void>;
  /** A short code the clinic types in to link the patient's record. Valid for 30 minutes. */
  getLinkCode(): Promise<{ code: string; expiresAt: string }>;
  /** Not cancelled or finished, soonest first. */
  getAppointments(): Promise<Appointment[]>;
  requestAppointment(input: NewAppointmentRequest): Promise<void>;
  cancelAppointment(id: string): Promise<void>;
  getReminderSettings(): Promise<ReminderSettings>;
  saveReminderSettings(settings: ReminderSettings): Promise<void>;
  revokeShare(id: string): Promise<void>;
  /** Newest first. */
  getNotifications(): Promise<AppNotification[]>;
  markNotificationsRead(ids: string[]): Promise<void>;
  /** Asks for a PDF. The server makes it in the background. Throws `NothingToExportError` when no record fits. */
  createExport(request: ExportRequest): Promise<void>;
  /** Newest first. */
  getExports(): Promise<ExportFile[]>;
  /** A link that opens the PDF. It works for a few minutes. */
  getExportLink(id: string): Promise<string>;
  /** Asks the privacy team to correct, show, restrict or delete the patient's data. */
  sendPrivacyRequest(type: PrivacyRequestType, details: string): Promise<void>;
}

const DAY_MS = 24 * 60 * 60 * 1000;

// A bundled image: Metro turns `require` into its asset number.
const sampleFile: number = require('../../assets/sample/lab-report.png');

// Changes last until the app restarts.
let entries = sampleEntries;
let shares = sampleShares;
let notifications = sampleNotifications;
let homeReadings: HomeReading[] = [];
let family: FamilyAccess[] = [];
let doctorInvites: DoctorInvite[] = [];
let appointments: Appointment[] = [];
let reminderSettings: ReminderSettings = { reminders: true, channel: 'none' };
let takenDates = new Set(healthSummary.adherence?.takenDates);

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const byClinicalDate = (a: Entry, b: Entry) => (b.clinicalDate ?? '').localeCompare(a.clinicalDate ?? '');

function withCurrentStatus(share: Share): Share {
  const ended = share.status === 'active' && new Date(share.expiresAt) <= new Date();
  return ended ? { ...share, status: 'expired' } : share;
}

const sampleRepository: Repository = {
  getAccount: async () => ({ name: patient.name, patientId: patient.id, termsVersion: '', termsAccepted: true }),
  acceptTerms: async () => {},
  createPatient: async () => {},
  claimPatient: async () => {},
  getPatient: async () => (actingFor() ? familyPatient : patient),
  getHealthSummary: async () => {
    if (actingFor()) return familySummary;
    return {
      ...healthSummary,
      bloodPressure: [
        ...healthSummary.bloodPressure,
        ...homeReadings
          .filter((reading) => reading.code === 'bp' && reading.value2 !== undefined)
          .map(({ takenAt, value, value2 }) => ({ date: takenAt, systolic: value, diastolic: value2! })),
      ].sort((a, b) => a.date.localeCompare(b.date)),
      adherence: healthSummary.adherence && { ...healthSummary.adherence, takenDates: [...takenDates] },
    };
  },
  getTrends: async (range) => {
    if (actingFor()) return { points: {}, reference: {} };
    const from = rangeStart(range);
    const points = Object.fromEntries(
      Object.entries(sampleTrends).map(([code, list]) => [code, list!.filter(({ date }) => !from || date >= from)]),
    );
    return { points, reference: {} };
  },
  getHomeReadings: async () => (actingFor() ? [] : [...homeReadings]).sort((a, b) => b.takenAt.localeCompare(a.takenAt)),
  addReading: async (reading) => {
    homeReadings = [...homeReadings, { ...reading, id: `R-${Date.now()}` }];
  },
  removeReading: async (id) => {
    homeReadings = homeReadings.filter((reading) => reading.id !== id);
  },
  setMedicineTaken: async (_key, taken) => {
    const today = toDay(new Date());
    takenDates = new Set([...takenDates].filter((day) => day !== today).concat(taken ? [today] : []));
  },
  getTimeline: async () => [...(actingFor() ? familyEntries : entries)].sort(byClinicalDate),
  getRecord: async (id) => (actingFor() ? familyEntries : entries).find((entry) => entry.id === id) ?? null,
  // Every sample file is the same fictional lab report.
  getDocumentFile: async () => ({ contentType: 'image/png', source: sampleFile }),
  moveDocument: async (documentId, to) => {
    entries = entries.map((entry) => {
      if (entry.file?.documentId !== documentId) return entry;
      const isPrescription = to === 'prescription';
      return {
        ...entry,
        type: isPrescription ? 'prescription' : 'lab',
        status: isPrescription ? 'pendingReview' : 'patientUpload',
        documentKind: isPrescription ? 'prescription' : 'lab-report',
        file: { ...entry.file, movableFrom: to },
      };
    });
  },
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
    const isPrescription = categoryOf(type) === 'prescription';
    entries = [
      ...entries,
      {
        id,
        type: entryTypeOf(type),
        // Only prescriptions are checked by a doctor.
        status: isPrescription ? 'pendingReview' : 'patientUpload',
        title: '',
        documentKind: type,
        summary: '',
        clinicalDate: date,
        uploadedAt: now,
        fileName: file.name,
        file: {
          documentId: id,
          state: 'available',
          movableFrom: isPrescription ? 'prescription' : categoryOf(type) === 'lab-report' ? 'lab-report' : undefined,
        },
      },
    ];
    if (isPrescription) {
      notifications = [
        { id: `N-${now}`, kind: 'waitingReview', recordId: id, at: now, read: false },
        ...notifications,
      ];
    }
  },
  findDuplicate: async () => null,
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
  createPackage: async ({ clinicId, recordIds, concern }) => {
    const clinic = clinics.find((c) => c.id === clinicId);
    if (!clinic) throw new Error(`Unknown clinic: ${clinicId}`);
    const now = Date.now();
    shares = [
      {
        id: `SH-${now}`,
        clinic,
        purpose: concern,
        createdAt: new Date(now).toISOString(),
        expiresAt: new Date(now + 7 * DAY_MS).toISOString(),
        status: 'active',
        isPackage: true,
        recordCount: recordIds.length,
      },
      ...shares,
    ];
  },
  getFamily: async () => ({ outgoing: family, incoming: [familyInvite] }),
  inviteFamily: async ({ email, canUpload }) => {
    family = [
      { id: `F-${Date.now()}`, email, canUpload, status: 'invited', expiresAt: new Date(Date.now() + 90 * DAY_MS).toISOString() },
      ...family,
    ];
  },
  stopFamily: async (id) => {
    family = family.map((access) => (access.id === id ? { ...access, status: 'revoked' } : access));
  },
  acceptFamily: async () => {},
  getDoctorInvites: async () => doctorInvites,
  inviteDoctor: async ({ name, email, recordIds }) => {
    doctorInvites = [
      {
        id: `X-${Date.now()}`,
        name,
        email,
        recordCount: recordIds.length,
        status: 'invited',
        expiresAt: new Date(Date.now() + 7 * DAY_MS).toISOString(),
      },
      ...doctorInvites,
    ];
    return '482913';
  },
  stopDoctorInvite: async (id) => {
    doctorInvites = doctorInvites.map((invite) => (invite.id === id ? { ...invite, status: 'revoked' } : invite));
  },
  getLinkCode: async () => ({ code: 'K7Q2M9XD', expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString() }),
  getAppointments: async () => appointments.filter((appointment) => isUpcoming(appointment, new Date())),
  requestAppointment: async ({ clinicId, preferredDate, reason }) => {
    const clinic = clinics.find((c) => c.id === clinicId);
    appointments = [
      ...appointments,
      { id: `A-${Date.now()}`, clinicName: clinic?.name ?? '', start: null, preferredDate, reason, status: 'requested' },
    ];
  },
  cancelAppointment: async (id) => {
    appointments = appointments.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a));
  },
  getReminderSettings: async () => reminderSettings,
  saveReminderSettings: async (settings) => {
    reminderSettings = settings;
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
  getExports: async () => [],
  getExportLink: async () => '',
  sendPrivacyRequest: async () => {},
};

/** The sample data while the demo account is signed in (or there is no backend), and the server otherwise. */
export const repository = new Proxy({} as Repository, {
  get: (_, method: keyof Repository) => (isDemo() ? sampleRepository : apiRepository)[method],
});
