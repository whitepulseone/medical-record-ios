/** Lab tests the server can chart, with the names and units of medical-record's OBSERVATIONS. Not translated. */
export const labTests: Record<string, { label: string; unit: string }> = {
  fbs: { label: 'Fasting blood sugar', unit: 'mg/dL' },
  ppbs: { label: 'Post-prandial blood sugar', unit: 'mg/dL' },
  rbs: { label: 'Random blood sugar', unit: 'mg/dL' },
  hba1c: { label: 'HbA1c', unit: '%' },
  total_chol: { label: 'Total cholesterol', unit: 'mg/dL' },
  ldl: { label: 'LDL cholesterol', unit: 'mg/dL' },
  hdl: { label: 'HDL cholesterol', unit: 'mg/dL' },
  tg: { label: 'Triglycerides', unit: 'mg/dL' },
  creatinine: { label: 'Serum creatinine', unit: 'mg/dL' },
  egfr: { label: 'eGFR', unit: 'mL/min/1.73m²' },
  hb: { label: 'Haemoglobin', unit: 'g/dL' },
  tsh: { label: 'TSH', unit: 'mIU/L' },
  alt: { label: 'ALT (SGPT)', unit: 'U/L' },
  uric_acid: { label: 'Uric acid', unit: 'mg/dL' },
};

/** Shown in Overview's own cards. Every other code gets a card of its own under the health trends. */
export const overviewCodes = new Set(['bp', 'ldl', 'total_chol', 'hba1c', 'fbs', 'weight', 'hr', 'bmi']);

/** Higher is better for these, so a rise is shown as good news. */
export const goodWhenHigher = new Set(['hdl', 'egfr', 'hb']);
