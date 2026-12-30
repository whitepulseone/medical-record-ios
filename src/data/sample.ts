// Fictional sample data, copied from the web prototype (src/data/seed.ts).
import { lastDays } from '@/utils/dates';

import type { AppNotification, Clinic, Entry, FamilyInvite, HealthSummary, Medicine, Patient, Share, Trends } from './types';

const lakeside: Clinic = { id: 'C-02', name: 'Lakeside Medical Centre', city: 'Kandy' };

const sunrise: Clinic = { id: 'C-01', name: 'Sunrise Family Clinic', city: 'Colombo 05' };
const galleRoad: Clinic = { id: 'C-03', name: 'Galle Road Polyclinic', city: 'Dehiwala' };

export const clinics: Clinic[] = [sunrise, lakeside, galleRoad];

export const patient: Patient = {
  id: 'PT-00482',
  name: 'Nimal Perera',
  dob: '1972-04-18',
  phone: '+94 77 123 4567',
};

const amlodipine: Medicine = {
  id: 'M-01',
  name: 'Amlodipine',
  strength: '5 mg',
  dose: '1 tablet',
  frequency: 'Once daily',
  duration: '90 days',
};

export const entries: Entry[] = [
  {
    id: 'E-1001',
    type: 'visit',
    status: 'signed',
    title: 'Follow-up · hypertension',
    summary: 'BP 138/86. Continue amlodipine 5 mg daily. Review in 3 months.',
    clinicalDate: '2026-12-02',
    clinic: lakeside,
    author: 'Dr. K. Rajapaksha',
    medicines: [amlodipine],
    versions: [
      {
        text: 'BP 138/86. Continue amlodipine 5 mg daily. Review in 3 months.',
        at: '2026-12-02T10:20:00Z',
        by: 'Dr. K. Rajapaksha',
      },
    ],
  },
  {
    id: 'E-1005',
    type: 'lab',
    status: 'signed',
    title: 'Blood sugar · HbA1c and fasting glucose',
    summary: 'HbA1c 5.7%, fasting glucose 94 mg/dL. Released by Lakeside Medical Centre.',
    clinicalDate: '2026-12-02',
    clinic: lakeside,
    author: 'Dr. K. Rajapaksha',
    fileName: 'blood-sugar-report.pdf',
    file: { documentId: 'D-1005', state: 'available' },
  },
  {
    id: 'E-1002',
    type: 'lab',
    status: 'patientUpload',
    title: 'Lipid profile',
    summary: 'LDL 138, total cholesterol 212, HDL 44 mg/dL. Asiri Laboratories.',
    clinicalDate: '2026-11-15',
    uploadedAt: '2026-12-10T08:12:00Z',
    fileName: 'lipid-profile.pdf',
    file: { documentId: 'D-1002', state: 'available', movableFrom: 'lab-report' },
  },
  {
    id: 'E-1003',
    type: 'visit',
    status: 'amended',
    title: 'Initial consultation',
    summary: 'Headaches for 2 weeks. BP 152/94. Started amlodipine 5 mg once daily.',
    clinicalDate: '2026-10-28',
    clinic: lakeside,
    author: 'Dr. K. Rajapaksha',
    versions: [
      {
        text: 'Headaches for 2 weeks. BP 152/94. Started amlodipine 10 mg once daily.',
        at: '2026-10-28T09:05:00Z',
        by: 'Dr. K. Rajapaksha',
      },
      {
        text: 'Headaches for 2 weeks. BP 152/94. Started amlodipine 5 mg once daily.',
        at: '2026-10-29T07:40:00Z',
        by: 'Dr. K. Rajapaksha',
        reason: 'Dose typed incorrectly',
      },
    ],
  },
  {
    id: 'E-1004',
    type: 'prescription',
    status: 'verified',
    title: 'Prescription · amlodipine',
    summary: 'Amlodipine 5 mg · 1 tablet once daily · 90 days',
    clinicalDate: '2026-10-28',
    clinic: lakeside,
    author: 'Dr. K. Rajapaksha',
    medicines: [amlodipine],
  },
];

export const healthSummary: HealthSummary = {
  followUp: { date: '2027-03-02', reason: 'Hypertension review', doctor: 'Dr. K. Rajapaksha', clinicName: lakeside.name },
  readings: { date: '2026-12-02', systolic: 138, diastolic: 86, pulse: 72, weightKg: 75.8 },
  medicines: [amlodipine],
  // Taken on 5 of the 6 days before today.
  adherence: { medicineKey: amlodipine.id, takenDates: lastDays(7).filter((_, i) => i !== 2 && i !== 6) },
  treatmentStart: '2026-10-28',
  bloodPressure: [
    { date: '2026-10-28', systolic: 152, diastolic: 94 },
    { date: '2026-11-15', systolic: 144, diastolic: 90 },
    { date: '2026-12-02', systolic: 138, diastolic: 86 },
  ],
  latest: {
    ldl: { date: '2026-11-15', value: 138 },
    total_chol: { date: '2026-11-15', value: 212 },
    fbs: { date: '2026-12-02', value: 94 },
    hba1c: { date: '2026-12-02', value: 5.7 },
    weight: { date: '2026-12-02', value: 75.8 },
    hr: { date: '2026-12-02', value: 72 },
  },
};

export const trends: Trends['points'] = {
  ldl: [
    { date: '2026-06-10', value: 162, verified: true },
    { date: '2026-11-15', value: 138, verified: true },
  ],
  total_chol: [
    { date: '2026-06-10', value: 236, verified: true },
    { date: '2026-11-15', value: 212, verified: true },
  ],
  hba1c: [
    { date: '2026-06-10', value: 5.9, verified: true },
    { date: '2026-12-02', value: 5.7, verified: true },
  ],
  weight: [
    { date: '2026-10-28', value: 77.2, verified: true },
    { date: '2026-12-02', value: 75.8, verified: true },
  ],
  hr: [
    { date: '2026-10-28', value: 80, verified: true },
    { date: '2026-12-02', value: 72, verified: true },
  ],
};

export const shares: Share[] = [
  {
    id: 'SH-01',
    clinic: lakeside,
    purpose: 'Ongoing care',
    createdAt: '2026-10-28T08:00:00Z',
    expiresAt: '2027-04-28T08:00:00Z',
    status: 'active',
  },
  {
    id: 'SH-02',
    clinic: galleRoad,
    purpose: 'Upcoming visit',
    createdAt: '2026-12-07T08:00:00Z',
    expiresAt: '2026-12-14T08:00:00Z',
    status: 'expired',
  },
  {
    id: 'SH-03',
    clinic: sunrise,
    purpose: 'Upcoming visit',
    createdAt: '2026-12-05T08:00:00Z',
    expiresAt: '2027-01-04T08:00:00Z',
    revokedAt: '2026-12-10T08:00:00Z',
    status: 'revoked',
  },
];

export const notifications: AppNotification[] = [
  {
    id: 'N-05',
    kind: 'followUp',
    doctor: 'Dr. K. Rajapaksha',
    date: '2027-03-02',
    at: '2026-12-21T06:30:00Z',
    read: false,
  },
  { id: 'N-04', kind: 'shareEnded', clinic: galleRoad, at: '2026-12-14T08:00:00Z', read: false },
  {
    id: 'N-03',
    kind: 'recordAdded',
    recordId: 'E-1005',
    recordType: 'lab',
    clinic: lakeside,
    at: '2026-12-02T14:05:00Z',
    read: true,
  },
  {
    id: 'N-02',
    kind: 'recordAdded',
    recordId: 'E-1001',
    recordType: 'visit',
    clinic: lakeside,
    at: '2026-12-02T10:20:00Z',
    read: true,
  },
  { id: 'N-01', kind: 'verified', recordId: 'E-1004', at: '2026-10-28T09:30:00Z', read: true },
];

// Someone in the patient's family who lets them see her records, so the demo can show viewing them.

/** Shared with the demo patient, who may view but not upload. */
export const familyInvite: FamilyInvite = {
  id: 'FI-01',
  email: 'nimal.perera@example.com',
  patientName: 'Kamala Perera',
  patientId: 'PT-00517',
  canUpload: false,
  status: 'active',
  expiresAt: '2027-06-30T00:00:00Z',
};

const metformin: Medicine = {
  id: 'M-11',
  name: 'Metformin',
  strength: '500 mg',
  dose: '1 tablet',
  frequency: 'Twice daily',
  duration: '60 days',
};

export const familyPatient: Patient = { id: 'PT-00517', name: 'Kamala Perera', dob: '1948-09-03', phone: '' };

export const familyEntries: Entry[] = [
  {
    id: 'E-2001',
    type: 'visit',
    status: 'signed',
    title: 'Diabetes review',
    summary: 'HbA1c 7.1%. Continue metformin 500 mg twice daily. Walk 30 minutes a day.',
    clinicalDate: '2026-11-20',
    clinic: sunrise,
    author: 'Dr. S. Fernando',
    medicines: [metformin],
  },
  {
    id: 'E-2002',
    type: 'lab',
    status: 'signed',
    title: 'HbA1c',
    summary: 'HbA1c 7.1%. Released by Sunrise Family Clinic.',
    clinicalDate: '2026-11-18',
    clinic: sunrise,
    author: 'Dr. S. Fernando',
    fileName: 'hba1c.pdf',
    file: { documentId: 'D-2002', state: 'available' },
  },
];

export const familySummary: HealthSummary = {
  readings: { date: '2026-11-20', systolic: 132, diastolic: 82 },
  medicines: [metformin],
  treatmentStart: '2026-08-14',
  bloodPressure: [
    { date: '2026-08-14', systolic: 136, diastolic: 84 },
    { date: '2026-11-20', systolic: 132, diastolic: 82 },
  ],
  latest: {
    hba1c: { date: '2026-11-18', value: 7.1 },
  },
};
