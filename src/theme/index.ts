// Design tokens from the Kit page of the mobile mockups. Change a value here, not in a screen.
import { Platform } from 'react-native';

export const colors = {
  teal: '#0f766e',
  tealDark: '#115e59',
  tealSoft: '#ccfbf1',
  ink: '#0b1f2a',
  slate: '#475569',
  background: '#e8f4f4',
  frost: '#f4fafb',
  /** Glass on iPhone, solid on Android. */
  card: Platform.OS === 'android' ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.58)',
  cardBorder: 'rgba(255,255,255,0.85)',
  white: '#ffffff',
  /** The soft ring around a field being typed in. */
  focusRing: 'rgba(15,118,110,0.16)',
  border: 'rgba(11,31,42,0.15)',
  hairline: '#e2e8f0',
  /** The camera screen is dark, so the page stands out. */
  camera: '#0a1215',
  cameraFrame: '#2dd4bf',
  cameraButton: 'rgba(255,255,255,0.12)',
  /** The dot on the bell. */
  unread: '#f43f5e',
  danger: '#be123c',
  dangerText: '#9f1239',
  dangerSoft: '#fff1f2',
  dangerBorder: '#fecdd3',
} as const;

export const statusColors = {
  signed: { background: '#ccfbf1', text: '#134e4a' },
  verified: { background: '#ccfbf1', text: '#134e4a' },
  active: { background: '#ccfbf1', text: '#134e4a' },
  amended: { background: '#ede9fe', text: '#4c1d95' },
  current: { background: '#ede9fe', text: '#4c1d95' },
  patientUpload: { background: '#e0f2fe', text: '#0c4a6e' },
  pendingReview: { background: '#fef3c7', text: '#78350f' },
  draft: { background: '#e2e8f0', text: '#1e293b' },
  expired: { background: '#e2e8f0', text: '#1e293b' },
  revoked: { background: '#ffe4e6', text: '#881337' },
  notUploaded: { background: '#ffe4e6', text: '#881337' },
} as const;

export type Status = keyof typeof statusColors;

/** How a measurement compares with a healthy target, as on the web app. */
export const levelColors = {
  inRange: { background: '#f0fdfa', text: '#115e59', dot: '#0d9488', bar: '#99f6e4' },
  borderline: { background: '#fffbeb', text: '#92400e', dot: '#f59e0b', bar: '#fde68a' },
  high: { background: '#fff1f2', text: '#9f1239', dot: '#e11d48', bar: '#fecdd3' },
  low: { background: '#eff6ff', text: '#1e40af', dot: '#3b82f6', bar: '#bfdbfe' },
  noData: { background: '#f8fafc', text: '#475569', dot: '#94a3b8', bar: '#e2e8f0' },
} as const;

export const chartColors = {
  line: '#0f766e',
  /** A second line on the same chart. */
  second: '#7c3aed',
  /** Blood pressure, the main chart. */
  strong: '#0b1f2a',
  band: '#ccfbf1',
  grid: '#e2e8f0',
  label: '#475569',
} as const;

/** The sign-in page: its sky, and the three records drawn on it. */
export const artColors = {
  skyTop: '#a5dcf5',
  skyBottom: '#d5f3ee',
  prescription: '#fdedc4',
  prescriptionLine: '#ddb760',
  prescriptionMark: '#9a3412',
  report: '#ffffff',
  reportLine: '#c3d0d9',
  reportGrid: '#e6edf1',
  reportChart: '#0e6ba8',
  note: '#d3f2e8',
  noteLine: '#8fd6bf',
  noteSignature: '#0f5b52',
  shadow: 'rgba(11,31,42,0.10)',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { chip: 8, control: 12, card: 20, full: 999 } as const;

/** Taller than the default 49, so Sinhala and Tamil labels are not cut off. */
export const TAB_BAR_HEIGHT = 58;

type Weight = 400 | 500 | 600 | 700;

export const textVariants = {
  largeTitle: { fontSize: 32, lineHeight: 40, weight: 700, display: true },
  display: { fontSize: 28, lineHeight: 34, weight: 700, display: true },
  title: { fontSize: 22, lineHeight: 28, weight: 700, display: true },
  headline: { fontSize: 17, lineHeight: 24, weight: 600, display: false },
  body: { fontSize: 15, lineHeight: 22, weight: 400, display: false },
  bodyStrong: { fontSize: 15, lineHeight: 22, weight: 600, display: false },
  label: { fontSize: 13, lineHeight: 18, weight: 500, display: false },
  caption: { fontSize: 12, lineHeight: 16, weight: 400, display: false },
} as const satisfies Record<string, { fontSize: number; lineHeight: number; weight: Weight; display: boolean }>;

export type TextVariant = keyof typeof textVariants;
