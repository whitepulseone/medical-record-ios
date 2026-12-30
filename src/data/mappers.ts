import { toDay } from '@/utils/dates';

import { entryTypeOf, kindOf } from './document-kinds';

import type {
  ApiAppointment,
  ApiDelegation,
  ApiExternalInvite,
  ApiFullAppointment,
  ApiHomeReading,
  ApiGrant,
  ApiItem,
  ApiNotification,
  ApiObservation,
  ApiObservations,
  ApiSummary,
  ApiTimelineItem,
  MedicineField,
} from './api-types';
import type {
  Appointment,
  AppNotification,
  Clinic,
  DoctorInvite,
  Entry,
  FamilyAccess,
  FamilyInvite,
  HealthSummary,
  HomeReading,
  Medicine,
  ReadingCode,
  Readings,
  Share,
  Trends,
  UpdateKind,
} from './types';

/** An entry, and how the server points at the same record when sharing or exporting it. */
export interface TimelineRecord {
  entry: Entry;
  shareItem: ApiItem;
  exportItem: ApiItem;
}

const knownTypes = new Set<string>(['encounter', 'transcription', 'report', 'document']);

export function toRecords(all: ApiTimelineItem[], clinics: Clinic[]): TimelineRecord[] {
  // A kind of record added to the server after this app was written is left out, instead of breaking the timeline.
  const items = all.filter((item) => knownTypes.has(item.type));
  // A checked prescription also comes as the photo it was made from. Show it once.
  const checked = new Set(items.map((item) => (item.type === 'transcription' ? item.documentId : null)));
  return items
    .filter((item) => item.type !== 'document' || (item.status === 'available' && !checked.has(item.id)))
    .map((item) => {
      const own: ApiItem = { type: item.type, id: item.id };
      return {
        entry: toEntry(item, clinics),
        // A report can't be shared itself, only its file.
        shareItem: item.type === 'report' ? { type: 'document', id: item.documentId } : own,
        exportItem: own,
      };
    });
}

function toEntry(item: ApiTimelineItem, clinics: Clinic[]): Entry {
  const clinicWith = (id?: string | null) => clinics.find((clinic) => clinic.id === id);
  const { id, clinicalDate } = item;
  switch (item.type) {
    case 'encounter': {
      const isVisit = item.kind === 'visit';
      return {
        id,
        clinicalDate,
        type: isVisit ? 'visit' : 'lab',
        status: item.status === 'amended' ? 'amended' : 'signed',
        title: item.content?.visitReason || (isVisit ? 'Clinic visit' : 'Lab result'),
        summary: item.content?.note ?? '',
        clinic: clinicWith(item.clinicId),
        author: item.authorName,
        versions: item.versions.map((version) => ({
          text: version.content.note,
          at: version.signedAt,
          by: version.signedByName,
          reason: version.reason,
        })),
      };
    }
    case 'transcription': {
      const medicines = (item.reviewed?.items ?? []).map(({ fields }, i) =>
        toMedicine(`${id}:${i}`, (field) => fields[field].value),
      );
      return {
        id,
        clinicalDate,
        type: 'prescription',
        status: item.status === 'verified' ? 'verified' : 'pendingReview',
        title: ['Prescription', medicines.map((medicine) => medicine.name).join(', ')].filter(Boolean).join(' · '),
        summary: medicines
          .map(({ name, strength, dose, frequency }) => [name, strength, dose, frequency].filter(Boolean).join(' · '))
          .join('\n'),
        uploadedAt: item.uploadedBy === 'patient' ? item.createdAt : undefined,
        // The patient may move their own upload until a doctor has checked it.
        file: {
          documentId: item.documentId,
          state: 'available',
          movableFrom: item.uploadedBy === 'patient' && item.status !== 'verified' ? 'prescription' : undefined,
        },
        clinic: clinicWith(item.reviewed?.clinicId),
        author: item.reviewed?.verifiedByName,
        medicines,
      };
    }
    case 'report':
      return {
        id,
        clinicalDate,
        type: 'lab',
        status: item.correctionNotice ? 'amended' : 'signed',
        title: item.title,
        summary: [item.facility, item.correctionNotice].filter(Boolean).join('\n'),
        file: { documentId: item.documentId, state: 'available' },
        clinic: clinicWith(item.clinicId),
      };
    case 'document': {
      const isPrescription = item.category === 'prescription';
      const isOwn = item.uploaderType === 'patient';
      const documentKind = kindOf(item.docType, item.category);
      return {
        id,
        clinicalDate,
        type: entryTypeOf(documentKind),
        // Only prescriptions are checked by a doctor.
        status: !isOwn ? 'signed' : isPrescription ? 'pendingReview' : 'patientUpload',
        // Shown only where the app's own name for the kind can't be: `documentKind` comes first.
        title: isPrescription ? 'Prescription' : item.category === 'lab-report' ? 'Lab report' : 'Document',
        documentKind,
        summary: '',
        uploadedAt: isOwn ? item.createdAt : undefined,
        fileName: item.fileName ?? undefined,
        file: {
          documentId: item.id,
          state: item.status === 'available' ? 'available' : item.status === 'rejected' ? 'rejected' : 'checking',
          movableFrom:
            isOwn && item.status === 'available' && (item.category === 'prescription' || item.category === 'lab-report')
              ? item.category
              : undefined,
        },
        clinic: clinicWith(item.clinicId),
      };
    }
  }
}

function toMedicine(id: string, value: (field: MedicineField) => string | null): Medicine {
  return {
    id,
    name: value('medicine') ?? '',
    strength: value('strength') ?? '',
    frequency: value('frequency') ?? '',
    dose: value('dose') ?? undefined,
    duration: value('duration') ?? undefined,
  };
}

export function toHealthSummary(
  summary: ApiSummary,
  observations: ApiObservations,
  appointments: ApiAppointment[],
  clinics: Clinic[],
  now = new Date(),
): HealthSummary {
  const series = flatten(observations);
  const current = summary.medicines.filter((medicine) => medicine.status !== 'stopped');
  const first = current[0];
  return {
    followUp: toFollowUp(summary, appointments, clinics, now),
    readings: toReadings(series),
    medicines: current.map((medicine) => toMedicine(medicine.key, (field) => medicine[field])),
    adherence: first && { medicineKey: first.key, takenDates: first.takenDates ?? [] },
    treatmentStart: first?.source?.documentDate ?? undefined,
    bloodPressure: series.flatMap(({ code, value, value2, date }) =>
      code === 'bp' && value2 !== undefined && date ? [{ date: day(date), systolic: value, diastolic: value2 }] : [],
    ),
    latest: toLatest(observations, series),
  };
}

const day = (date: string) => date.slice(0, 10);

/** A booked appointment, or else the review date from the last visit. Never one that has passed. */
function toFollowUp(
  { nextReview }: ApiSummary,
  appointments: ApiAppointment[],
  clinics: Clinic[],
  now: Date,
): HealthSummary['followUp'] {
  const booked = appointments
    .filter(({ status, start }) => status === 'booked' && start && new Date(start) > now)
    .sort((a, b) => a.start!.localeCompare(b.start!))[0];
  if (booked) {
    return {
      // The day in the phone's time zone, like the time shown beside it.
      date: toDay(new Date(booked.start!)),
      at: booked.start!,
      reason: booked.reason,
      doctor: booked.clinicianName ?? undefined,
      clinicName: booked.clinicName,
    };
  }
  if (!nextReview || nextReview.date < toDay(now)) return undefined;
  return {
    date: nextReview.date,
    doctor: nextReview.with,
    clinicName: clinics.find(({ id }) => id === nextReview.clinicId)?.name,
  };
}

/** One list, oldest first within each code, whichever way the server sent it. */
function flatten({ codes, series }: ApiObservations): ApiObservation[] {
  return codes ? codes.flatMap(({ code, points }) => points.map((point) => ({ ...point, code }))) : (series ?? []);
}

function toLatest(observations: ApiObservations, series: ApiObservation[]): HealthSummary['latest'] {
  const latest: HealthSummary['latest'] = {};
  for (const { code, value, date } of series) if (date) latest[code] = { date: day(date), value };
  // The grouped answer also has the newest value of all history, outside the chosen range.
  for (const { code, latest: newest } of observations.codes ?? []) {
    if (newest?.date) latest[code] = { date: day(newest.date), value: newest.value };
  }
  return latest;
}

/** The latest blood pressure, with the pulse and weight from the same day. */
function toReadings(series: ApiObservation[]): Readings | undefined {
  const pressure = series.findLast(({ code, value2, date }) => code === 'bp' && value2 !== undefined && date);
  if (!pressure?.date || pressure.value2 === undefined) return undefined;
  const sameDay = (code: string) => series.findLast((reading) => reading.code === code && reading.date === pressure.date);
  return {
    date: pressure.date,
    systolic: pressure.value,
    diastolic: pressure.value2,
    pulse: sameDay('hr')?.value,
    weightKg: sameDay('weight')?.value,
  };
}

/** Points per code from `from` on (a day, or null for all), for the trend charts. */
export function toTrends(observations: ApiObservations, from: string | null): Trends {
  const points: Trends['points'] = {};
  for (const { code, value, date, verified } of flatten(observations)) {
    // Older servers ignore the range and send everything.
    if (!date || (from && day(date) < from)) continue;
    (points[code] ??= []).push({ date: day(date), value, verified });
  }
  const reference: Trends['reference'] = {};
  for (const [code, { ref }] of Object.entries(observations.reference ?? {})) if (ref) reference[code] = ref;
  return { points, reference };
}

export function toHomeReading({ id, code, value, value2, takenAt }: ApiHomeReading): HomeReading {
  return { id, code: code as ReadingCode, value, value2, takenAt: day(takenAt) };
}

export function toShare(grant: ApiGrant): Share {
  const { id, purpose, createdAt, expiresAt, revokedAt, status, isPackage, itemCount } = grant;
  const clinic = { id: grant.clinicId, name: grant.clinicName ?? '', city: grant.clinicCity ?? '' };
  return { id, clinic, purpose, createdAt, expiresAt, revokedAt, status, isPackage, recordCount: itemCount };
}

export function toFamilyAccess(d: ApiDelegation): FamilyAccess {
  return {
    id: d.id,
    email: d.delegateEmail,
    name: d.delegateName,
    canUpload: d.actions.includes('upload'),
    status: d.status,
    expiresAt: d.expiresAt,
  };
}

export function toFamilyInvite(d: ApiDelegation): FamilyInvite {
  return { ...toFamilyAccess(d), patientName: d.patientName ?? '', patientId: d.patientId ?? '' };
}

export function toDoctorInvite({ id, name, email, itemCount, status, expiresAt }: ApiExternalInvite): DoctorInvite {
  return { id, name, email, recordCount: itemCount, status, expiresAt };
}

export function toAppointment(a: ApiFullAppointment): Appointment {
  return {
    id: a.id,
    clinicName: a.clinicName,
    doctor: a.clinicianName ?? undefined,
    start: a.start,
    preferredDate: a.preferredDate,
    reason: a.reason,
    status: a.status as Appointment['status'],
  };
}

// The server only sends an English sentence, so that is all there is to tell these apart by.
// They are in apps/notification-service/src/main.ts. One that changes there falls back to "other" here.
const updates: Record<string, UpdateKind | 'verified'> = {
  'Your document was accepted and added to your records': 'documentAdded',
  'An upload could not be accepted. Please try another file.': 'documentRejected',
  'A new signed record was added to your history': 'recordAdded',
  'A record in your history was amended': 'recordAmended',
  'A doctor verified your prescription': 'verified',
  'A new report is available in your records': 'reportAdded',
  'A report in your history was corrected': 'reportCorrected',
  'Your appointment was confirmed': 'appointmentConfirmed',
  'An appointment was cancelled': 'appointmentCancelled',
  'Reminder: you have an appointment tomorrow': 'appointmentReminder',
  'Your records export is ready to download': 'exportReady',
  'Your privacy request has a decision': 'requestDecided',
  'A family member accepted access to your records': 'familyAccepted',
  'Family access to a record was ended': 'familyEnded',
  'An outside doctor opened the records you shared': 'doctorOpened',
  'Your account is now linked to your clinic record': 'accountLinked',
};

export function toNotification({ id, title, link, read, createdAt }: ApiNotification): AppNotification {
  const base = { id, read, at: createdAt };
  const recordId = link?.match(/^\/patient\/records\/(.+)$/)?.[1];
  const update = updates[title] ?? 'other';
  if (update !== 'verified') return { ...base, kind: 'update', update, recordId };
  return recordId ? { ...base, kind: 'verified', recordId } : { ...base, kind: 'update', update: 'other' };
}
