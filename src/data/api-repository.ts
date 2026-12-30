import { isUpcoming } from '@/utils/appointments';
import { toDay } from '@/utils/dates';
import { rangeStart } from '@/utils/health';

import { actingFor } from './acting';
import { api, authHeaders } from './api-client';
import type {
  ApiAppointment,
  ApiClinic,
  ApiDelegation,
  ApiExternalInvite,
  ApiFullAppointment,
  ApiHomeReading,
  ApiExport,
  ApiGrant,
  ApiItem,
  ApiMe,
  ApiNotification,
  ApiObservations,
  ApiReminderSettings,
  ApiSummary,
  ApiTimelineItem,
} from './api-types';
import { apiUrl } from './config';
import { NothingToExportError } from './errors';
import {
  toAppointment,
  toDoctorInvite,
  toFamilyAccess,
  toFamilyInvite,
  toHealthSummary,
  toHomeReading,
  toNotification,
  toRecords,
  toShare,
  toTrends,
} from './mappers';
import { queryClient } from './query-client';
import type { Repository } from './repository';
import type { Account, Clinic, Entry, ExportSection } from './types';
import { findDuplicate, uploadDocument } from './upload-document';

const CLINICS_FRESH_MS = 5 * 60 * 1000;

async function getAccount(): Promise<Account> {
  const { name, email, patientId, legal } = await api<ApiMe>('/registry/me', { asSelf: true });
  return {
    name,
    email,
    patientId,
    termsVersion: legal.currentVersion,
    termsAccepted: legal.acceptedVersion === legal.currentVersion,
  };
}

async function getClinics(): Promise<Clinic[]> {
  const clinics = await api<ApiClinic[]>('/registry/clinics/directory');
  return clinics.map(({ id, name, city = '' }) => ({ id, name, city }));
}

/**
 * The address of the records on screen: the patient's own, or the family member's they are viewing.
 * Uses the account that is already loaded; signing out clears it.
 */
async function patientPath() {
  const person = actingFor();
  if (person) return `/patients/${encodeURIComponent(person.patientId)}`;
  const { patientId } = await queryClient.fetchQuery({
    queryKey: ['account'],
    queryFn: getAccount,
    staleTime: Infinity,
  });
  if (!patientId) throw new Error('This account has no patient profile yet');
  return `/patients/${encodeURIComponent(patientId)}`;
}

/** Records only carry a clinic's id. The names hardly ever change. */
const knownClinics = () =>
  queryClient.fetchQuery({ queryKey: ['clinics'], queryFn: getClinics, staleTime: CLINICS_FRESH_MS });

/** Newest clinical date first, and records without one last. */
/** How the server points at each chosen record. Throws if one can no longer be shared, rather than share fewer. */
async function shareItemsFor(recordIds: string[]) {
  const items = (await getShareable()).filter(({ entry }) => recordIds.includes(entry.id)).map(({ shareItem }) => shareItem);
  if (items.length !== recordIds.length) throw new Error('A chosen record can no longer be shared');
  return items;
}

async function getRecords() {
  const [{ items }, clinics] = await Promise.all([
    patientPath().then((path) => api<{ items: ApiTimelineItem[] }>(`${path}/timeline`)),
    knownClinics(),
  ]);
  return toRecords(items, clinics);
}

/** Records the server lets this patient share. */
async function getShareable() {
  const [records, { items }] = await Promise.all([
    getRecords(),
    api<{ items: ApiItem[] }>('/sharing/grants/shareable'),
  ]);
  const allowed = new Set(items.map(({ type, id }) => `${type}:${id}`));
  return records.filter(({ shareItem }) => allowed.has(`${shareItem.type}:${shareItem.id}`));
}

function sectionOf({ status, type }: Entry): ExportSection | null {
  if (status === 'pendingReview') return null;
  return status === 'patientUpload' ? 'upload' : type;
}

export const apiRepository: Repository = {
  getAccount,
  acceptTerms: async (version) => {
    await api('/registry/me/legal-acceptance', { body: { version, accepted: true } });
  },
  createPatient: async ({ name, dob, phone }) => {
    await api('/registry/me/patient', {
      body: { name, dateOfBirth: dob, dobUnknown: dob === null, phone: phone || undefined },
    });
  },
  claimPatient: async (code) => {
    await api('/registry/me/claim', { body: { code } });
  },
  getPatient: async () => {
    const person = actingFor();
    if (person) return { id: person.patientId, name: person.name };
    const { name, patientId } = await getAccount();
    return { id: patientId ?? '', name };
  },
  getHealthSummary: async () => {
    const path = await patientPath();
    const [summary, observations, appointments, clinics] = await Promise.all([
      api<ApiSummary>(`/clinical${path}/summary`),
      api<ApiObservations>(`/clinical${path}/observations`),
      api<ApiAppointment[]>('/scheduling/me/appointments'),
      knownClinics(),
    ]);
    return toHealthSummary(summary, observations, appointments, clinics);
  },
  getTrends: async (range) => {
    const path = await patientPath();
    const observations = await api<ApiObservations>(`/clinical${path}/observations?range=${range}`);
    return toTrends(observations, rangeStart(range));
  },
  getHomeReadings: async () => {
    const path = await patientPath();
    return (await api<{ items: ApiHomeReading[] }>(`/clinical${path}/readings`)).items.map(toHomeReading);
  },
  addReading: async (reading) => {
    await api(`/clinical${await patientPath()}/readings`, { body: reading });
  },
  removeReading: async (id) => {
    await api(`/clinical${await patientPath()}/readings/${encodeURIComponent(id)}/remove`, { body: {} });
  },
  setMedicineTaken: async (key, taken) => {
    const path = await patientPath();
    await api(`/clinical${path}/medicines/${encodeURIComponent(key)}/taken`, { body: { date: toDay(new Date()), taken } });
  },
  getTimeline: async () => (await getRecords()).map(({ entry }) => entry),
  // The timeline already leaves out what this patient may not see.
  getRecord: async (id) => (await getRecords()).find(({ entry }) => entry.id === id)?.entry ?? null,
  getDocumentFile: async (documentId) => {
    const path = `/documents/documents/${encodeURIComponent(documentId)}`;
    const { contentType } = await api<{ contentType: string }>(path);
    // The file is streamed to the phone with the patient's token. It is never given a shareable link.
    return { contentType, source: { uri: `${apiUrl}${path}/content`, headers: await authHeaders() } };
  },
  moveDocument: async (documentId, to) => {
    await api(`/documents/documents/${encodeURIComponent(documentId)}/category`, { body: { category: to } });
  },
  getShareableRecords: async () =>
    (await getShareable()).map(({ entry }) => entry).filter(({ status }) => status !== 'pendingReview'),
  uploadDocument,
  findDuplicate,
  getClinics,
  getShares: async () => {
    const shares = (await api<ApiGrant[]>('/sharing/grants')).map(toShare);
    // The server sends the newest first.
    return [
      ...shares.filter(({ status }) => status === 'active'),
      ...shares.filter(({ status }) => status !== 'active'),
    ];
  },
  createShare: async ({ clinicId, days, purpose, recordIds }) => {
    const share = { clinicId, days, purpose };
    if (!recordIds) {
      // This also covers prescriptions waiting for a check: sharing them is what puts them in a doctor's queue.
      await api('/sharing/grants', { body: { ...share, allReleased: true } });
      return;
    }
    const items = (await getShareable())
      .filter(({ entry }) => recordIds.includes(entry.id))
      .map(({ shareItem }) => shareItem);
    // Someone chose exactly these, so don't quietly share fewer.
    if (items.length !== recordIds.length) throw new Error('A chosen record can no longer be shared');
    await api('/sharing/grants', { body: { ...share, items } });
  },
  createPackage: async ({ clinicId, recordIds, concern, idempotencyKey }) => {
    const items = await shareItemsFor(recordIds);
    await api('/sharing/grants/packages', { body: { clinicId, items, concern, idempotencyKey } });
  },
  getFamily: async () => {
    const { outgoing, incoming } = await api<{ outgoing: ApiDelegation[]; incoming: ApiDelegation[] }>('/sharing/delegations');
    return { outgoing: outgoing.map(toFamilyAccess), incoming: incoming.map(toFamilyInvite) };
  },
  inviteFamily: async ({ email, canUpload }) => {
    await api('/sharing/delegations', { body: { email, actions: canUpload ? ['view', 'upload'] : ['view'] } });
  },
  stopFamily: async (id) => {
    await api(`/sharing/delegations/${encodeURIComponent(id)}/revoke`, { body: {} });
  },
  acceptFamily: async (id) => {
    await api(`/sharing/delegations/${encodeURIComponent(id)}/accept`, { body: { confirmAdult: true } });
  },
  getDoctorInvites: async () =>
    (await api<{ outgoing: ApiExternalInvite[] }>('/sharing/external-invites')).outgoing.map(toDoctorInvite),
  inviteDoctor: async ({ name, email, recordIds }) => {
    const items = await shareItemsFor(recordIds);
    const { code } = await api<{ code: string }>('/sharing/external-invites', { body: { name, email, items, days: 7 } });
    return code;
  },
  stopDoctorInvite: async (id) => {
    await api(`/sharing/external-invites/${encodeURIComponent(id)}/revoke`, { body: {} });
  },
  getLinkCode: async () => api<{ code: string; expiresAt: string }>('/registry/me/clinic-link-code', { body: {} }),
  getAppointments: async () =>
    (await api<ApiFullAppointment[]>('/scheduling/me/appointments'))
      .map(toAppointment)
      .filter((appointment) => isUpcoming(appointment, new Date())),
  requestAppointment: async ({ clinicId, preferredDate, reason }) => {
    await api('/scheduling/me/appointment-requests', { body: { clinicId, preferredDate, reason: reason || undefined } });
  },
  cancelAppointment: async (id) => {
    await api(`/scheduling/me/appointments/${encodeURIComponent(id)}/cancel`, { body: {} });
  },
  getReminderSettings: async () => {
    const { reminders, channel } = await api<ApiReminderSettings>('/notifications/notifications/preferences');
    return { reminders, channel };
  },
  saveReminderSettings: async (settings) => {
    await api('/notifications/notifications/preferences', { method: 'PUT', body: settings });
  },
  revokeShare: async (id) => {
    await api(`/sharing/grants/${encodeURIComponent(id)}/revoke`, { body: {} });
  },
  getNotifications: async () =>
    (await api<{ items: ApiNotification[] }>('/notifications/notifications')).items.map(toNotification),
  markNotificationsRead: async (ids) => {
    await Promise.all(
      ids.map((id) => api(`/notifications/notifications/${encodeURIComponent(id)}/read`, { body: {} })),
    );
  },
  createExport: async ({ sections, months }) => {
    const from = new Date();
    from.setMonth(from.getMonth() - (months ?? 0));
    const items = (await getRecords())
      .filter(({ entry }) => {
        const section = sectionOf(entry);
        const inPeriod = months === null || (entry.clinicalDate !== null && entry.clinicalDate >= toDay(from));
        return section !== null && sections.includes(section) && inPeriod;
      })
      .map(({ exportItem }) => exportItem);
    // The server takes an empty list to mean "everything", which is the opposite of what was asked.
    if (items.length === 0) throw new NothingToExportError();
    await api('/documents/exports', { body: { items, title: 'Medifo health record' } });
  },
  getExports: async () =>
    (await api<ApiExport[]>('/documents/exports')).map(({ id, status, createdAt }) => ({
      id,
      createdAt,
      status: status === 'queued' ? 'preparing' : status,
    })),
  getExportLink: async (id) => {
    const { url } = await api<{ url: string }>(`/documents/exports/${encodeURIComponent(id)}/link`, { body: {} });
    // The server's link starts with "/api".
    return apiUrl.replace(/\/api$/, '') + url;
  },
  sendPrivacyRequest: async (type, details) => {
    await api('/clinical/privacy-requests', { body: { type, details } });
  },
};
