import type { StudentRecord } from './sheetData';

export type DepartmentFieldType = 'yn' | 'text' | 'textarea' | 'transfer' | 'date' | 'select';

export interface DepartmentFieldDef {
  key: string;
  label: string;
  sheetHeader: string;
  type: DepartmentFieldType;
  options?: string[];
  placeholder?: string;
  syncLegacyField?: 'status' | 'dropoutReason' | 'counsellingRequired' | 'transferRequestDept' | 'deptRemarks';
}

export interface DepartmentSchemaConfig {
  slicerName: string;
  sheetTabName: string;
  fields: DepartmentFieldDef[];
}

export const MASTER_ATON_COLUMNS: Array<{
  key: keyof StudentRecord;
  label: string;
  sheetHeader: string;
  sticky?: boolean;
}> = [
  { key: 'sNo', label: 'S.No', sheetHeader: 'S.No', sticky: true },
  { key: 'division', label: 'Division', sheetHeader: 'Division Name' },
  { key: 'taluk', label: 'Taluk', sheetHeader: 'Taluk Name' },
  { key: 'block', label: 'Block', sheetHeader: 'Block Name' },
  { key: 'school', label: 'School', sheetHeader: 'School Name' },
  { key: 'studentName', label: 'Student Name', sheetHeader: 'Student Name', sticky: true },
  { key: 'category', label: 'Category', sheetHeader: 'Category' },
  { key: 'emisId', label: 'EMIS ID', sheetHeader: 'EMIS_ID' },
  { key: 'gender', label: 'Gender', sheetHeader: 'Gender' },
  { key: 'std', label: 'Std', sheetHeader: 'Std' },
  { key: 'sec', label: 'Sec', sheetHeader: 'Sec' },
  { key: 'absentDays', label: 'Absent Days', sheetHeader: 'Absent Days' },
  { key: 'address', label: 'Address', sheetHeader: 'Address' },
  { key: 'contactNo', label: 'Contact No', sheetHeader: 'Contact No' },
];

export const TRANSFER_DEPT_OPTIONS: string[] = [
  'Health Department',
  'Labour Department',
  'DCPO',
  'Social Welfare Department',
  'Fisheries Department',
  'Revenue Department',
  'DDRO',
  'DSE',
  'ICTC Counsellors',
];

export const DDRO_COUNSELLING_TYPES: string[] = [
  'Physiotherapy',
  'Speech Therapy',
  'Occupational Therapy',
  'Behavioural Therapy',
  'Special Education',
  'Auditory / Hearing Training',
  'Vision Rehabilitation',
  'Parental / Home Care',
];

export const DEPARTMENT_SCHEMAS: Record<string, DepartmentSchemaConfig> = {
  'Health Department': {
    slicerName: 'Health Department',
    sheetTabName: 'Health Dept',
    fields: [
      {
        key: 'reAdmitted',
        label: 'Re-admitted',
        sheetHeader: 'Re-admitted',
        type: 'yn',
        syncLegacyField: 'status',
      },
      {
        key: 'problemIdentification',
        label: 'Health issue/ Diagnosis',
        sheetHeader: 'Health issue/ Diagnosis',
        type: 'text',
        placeholder: 'Enter health issue / diagnosis...',
      },
      {
        key: 'presentHealthSituation',
        label: 'Present Health',
        sheetHeader: 'Present Health',
        type: 'text',
        placeholder: 'Enter present health...',
      },
      {
        key: 'acuteOrChronic',
        label: 'Whether Acute / Chronic',
        sheetHeader: 'Whether Acute / Chronic',
        type: 'select',
        options: ['Acute', 'Chronic'],
      },
      {
        key: 'fitForSchool',
        label: 'Fit for school',
        sheetHeader: 'Fit for school',
        type: 'yn',
      },
      {
        key: 'transferRequestDept',
        label: 'Transfer to other dept',
        sheetHeader: 'Transfer to other dept',
        type: 'transfer',
        options: TRANSFER_DEPT_OPTIONS,
        syncLegacyField: 'transferRequestDept',
      },
      {
        key: 'transferReason',
        label: 'Reason for Transfer',
        sheetHeader: 'Reason for Transfer',
        type: 'text',
        placeholder: 'Reason for transfer...',
      },
      {
        key: 'counsellingYN',
        label: 'Counselling needed',
        sheetHeader: 'Counselling needed',
        type: 'yn',
        syncLegacyField: 'counsellingRequired',
      },
      {
        key: 'actionTakenRemarks',
        label: 'Action taken / Remarks',
        sheetHeader: 'Action taken / Remarks',
        type: 'textarea',
        placeholder: 'Action taken / remarks...',
        syncLegacyField: 'deptRemarks',
      },
    ],
  },
  'Labour Department': {
    slicerName: 'Labour Department',
    sheetTabName: 'Labour Dept',
    fields: [
      {
        key: 'reAdmitted',
        label: 'Readmitted',
        sheetHeader: 'Readmitted',
        type: 'yn',
        syncLegacyField: 'status',
      },
      {
        key: 'involvedInLabour',
        label: 'Involved in labour or employment',
        sheetHeader: 'Involved in labour or employment',
        type: 'yn',
      },
      {
        key: 'whereEmployed',
        label: 'Where employed',
        sheetHeader: 'Where employed',
        type: 'text',
        placeholder: 'Workplace / sector details...',
      },
      {
        key: 'actionTakenRemarks',
        label: 'Action taken / Remarks',
        sheetHeader: 'Action taken / Remarks',
        type: 'textarea',
        placeholder: 'Action taken / remarks...',
        syncLegacyField: 'deptRemarks',
      },
      {
        key: 'counsellingYN',
        label: 'Counselling needed',
        sheetHeader: 'Counselling needed',
        type: 'yn',
        syncLegacyField: 'counsellingRequired',
      },
      {
        key: 'transferRequestDept',
        label: 'Transfer to other dept',
        sheetHeader: 'Transfer to other dept',
        type: 'transfer',
        options: TRANSFER_DEPT_OPTIONS,
        syncLegacyField: 'transferRequestDept',
      },
      {
        key: 'transferReason',
        label: 'Reason for Transfer',
        sheetHeader: 'Reason for Transfer',
        type: 'text',
        placeholder: 'Reason for transfer...',
      },
    ],
  },
  'Fisheries Department': {
    slicerName: 'Fisheries Department',
    sheetTabName: 'Fisheries Dept',
    fields: [
      {
        key: 'reAdmitted',
        label: 'Readmitted',
        sheetHeader: 'Readmitted',
        type: 'yn',
        syncLegacyField: 'status',
      },
      {
        key: 'involvedInFishing',
        label: 'Involved in fishing',
        sheetHeader: 'Involved in fishing',
        type: 'yn',
      },
      {
        key: 'actionTakenRemarks',
        label: 'Action taken / Remarks',
        sheetHeader: 'Action taken / Remarks',
        type: 'textarea',
        placeholder: 'Action taken / remarks...',
        syncLegacyField: 'deptRemarks',
      },
      {
        key: 'counsellingYN',
        label: 'Counselling needed',
        sheetHeader: 'Counselling needed',
        type: 'yn',
        syncLegacyField: 'counsellingRequired',
      },
      {
        key: 'transferRequestDept',
        label: 'Transfer to other dept',
        sheetHeader: 'Transfer to other dept',
        type: 'transfer',
        options: TRANSFER_DEPT_OPTIONS,
        syncLegacyField: 'transferRequestDept',
      },
      {
        key: 'transferReason',
        label: 'Reason for Transfer',
        sheetHeader: 'Reason for Transfer',
        type: 'text',
        placeholder: 'Reason for transfer...',
      },
    ],
  },
  'Revenue Department': {
    slicerName: 'Revenue Department',
    sheetTabName: 'Revenue Dept',
    fields: [
      {
        key: 'reAdmitted',
        label: 'Re-admitted',
        sheetHeader: 'Re-admitted',
        type: 'yn',
        syncLegacyField: 'status',
      },
      {
        key: 'dropoutReason',
        label: 'Dropout Reason',
        sheetHeader: 'Dropout Reason',
        type: 'text',
        placeholder: 'Enter dropout reason...',
        syncLegacyField: 'dropoutReason',
      },
      {
        key: 'actionTakenRemarks',
        label: 'Action taken / Remarks',
        sheetHeader: 'Action taken / Remarks',
        type: 'textarea',
        placeholder: 'Action taken / remarks...',
        syncLegacyField: 'deptRemarks',
      },
      {
        key: 'counsellingYN',
        label: 'Counselling',
        sheetHeader: 'Counselling',
        type: 'yn',
        syncLegacyField: 'counsellingRequired',
      },
      {
        key: 'transferRequestDept',
        label: 'Transfer to other dept',
        sheetHeader: 'Transfer to other dept',
        type: 'transfer',
        options: TRANSFER_DEPT_OPTIONS,
        syncLegacyField: 'transferRequestDept',
      },
      {
        key: 'transferReason',
        label: 'Reason for Transfer',
        sheetHeader: 'Reason for Transfer',
        type: 'text',
        placeholder: 'Reason for transfer...',
      },
    ],
  },
  'Social Welfare': {
    slicerName: 'Social Welfare',
    sheetTabName: 'Social Welfare Dept',
    fields: [
      {
        key: 'reAdmitted',
        label: 'Re-admitted',
        sheetHeader: 'Re-admitted',
        type: 'yn',
        syncLegacyField: 'status',
      },
      {
        key: 'dropoutReason',
        label: 'Dropout Reason',
        sheetHeader: 'Dropout Reason',
        type: 'text',
        placeholder: 'Enter dropout reason...',
        syncLegacyField: 'dropoutReason',
      },
      {
        key: 'actionTakenRemarks',
        label: 'Action taken / Remarks',
        sheetHeader: 'Action taken / Remarks',
        type: 'textarea',
        placeholder: 'Action taken / remarks...',
        syncLegacyField: 'deptRemarks',
      },
      {
        key: 'transferRequestDept',
        label: 'Transfer to other dept',
        sheetHeader: 'Transfer to other dept',
        type: 'transfer',
        options: TRANSFER_DEPT_OPTIONS,
        syncLegacyField: 'transferRequestDept',
      },
      {
        key: 'transferReason',
        label: 'Reason for Transfer',
        sheetHeader: 'Reason for Transfer',
        type: 'text',
        placeholder: 'Reason for transfer...',
      },
      {
        key: 'counsellingYN',
        label: 'Counselling needed',
        sheetHeader: 'Counselling needed',
        type: 'yn',
        syncLegacyField: 'counsellingRequired',
      },
    ],
  },
  'DCPO': {
    slicerName: 'DCPO',
    sheetTabName: 'DCPO',
    fields: [
      {
        key: 'reAdmitted',
        label: 'Re-admitted',
        sheetHeader: 'Re-admitted',
        type: 'yn',
        syncLegacyField: 'status',
      },
      {
        key: 'dropoutReason',
        label: 'Dropout Reason',
        sheetHeader: 'Dropout Reason',
        type: 'text',
        placeholder: 'Enter dropout reason...',
        syncLegacyField: 'dropoutReason',
      },
      {
        key: 'counsellorName',
        label: 'Counsellor Name',
        sheetHeader: 'Counsellor Name',
        type: 'text',
        placeholder: 'Counsellor name...',
      },
      {
        key: 'counsellingDate',
        label: 'Date of Counselling',
        sheetHeader: 'Date of Counselling',
        type: 'date',
      },
      {
        key: 'actionTakenRemarks',
        label: 'Action taken / Remarks',
        sheetHeader: 'Action taken / Remarks',
        type: 'textarea',
        placeholder: 'Action taken / remarks...',
        syncLegacyField: 'deptRemarks',
      },
      {
        key: 'transferRequestDept',
        label: 'Transfer to other dept',
        sheetHeader: 'Transfer to other dept',
        type: 'transfer',
        options: TRANSFER_DEPT_OPTIONS,
        syncLegacyField: 'transferRequestDept',
      },
      {
        key: 'transferReason',
        label: 'Reason for Transfer',
        sheetHeader: 'Reason for Transfer',
        type: 'text',
        placeholder: 'Reason for transfer...',
      },
    ],
  },
  'ICTC Counsellors': {
    slicerName: 'ICTC Counsellors',
    sheetTabName: 'ICTC Counsellors',
    fields: [
      {
        key: 'reAdmitted',
        label: 'Re-admitted',
        sheetHeader: 'Re-admitted',
        type: 'yn',
        syncLegacyField: 'status',
      },
      {
        key: 'dropoutReason',
        label: 'Dropout Reason',
        sheetHeader: 'Dropout Reason',
        type: 'text',
        placeholder: 'Enter dropout reason...',
        syncLegacyField: 'dropoutReason',
      },
      {
        key: 'counsellorName',
        label: 'Counsellor Name',
        sheetHeader: 'Counsellor Name',
        type: 'text',
        placeholder: 'Counsellor name...',
      },
      {
        key: 'counsellingDate',
        label: 'Date of Counselling',
        sheetHeader: 'Date of Counselling',
        type: 'date',
      },
      {
        key: 'actionTakenRemarks',
        label: 'Action taken / Remarks',
        sheetHeader: 'Action taken / Remarks',
        type: 'textarea',
        placeholder: 'Action taken / remarks...',
        syncLegacyField: 'deptRemarks',
      },
      {
        key: 'transferRequestDept',
        label: 'Transfer to other dept',
        sheetHeader: 'Transfer to other dept',
        type: 'transfer',
        options: TRANSFER_DEPT_OPTIONS,
        syncLegacyField: 'transferRequestDept',
      },
      {
        key: 'transferReason',
        label: 'Reason for Transfer',
        sheetHeader: 'Reason for Transfer',
        type: 'text',
        placeholder: 'Reason for transfer...',
      },
    ],
  },
  'DDRO': {
    slicerName: 'DDRO',
    sheetTabName: 'DDRO',
    fields: [
      {
        key: 'reAdmitted',
        label: 'Re-admitted',
        sheetHeader: 'Re-admitted',
        type: 'yn',
        syncLegacyField: 'status',
      },
      {
        key: 'dropoutReason',
        label: 'Dropout Reason',
        sheetHeader: 'Dropout Reason',
        type: 'text',
        placeholder: 'Enter dropout reason...',
        syncLegacyField: 'dropoutReason',
      },
      {
        key: 'typeOfCounselling',
        label: 'Type of Counselling',
        sheetHeader: 'Type of Counselling',
        type: 'select',
        options: DDRO_COUNSELLING_TYPES,
      },
      {
        key: 'actionTakenRemarks',
        label: 'Action taken / Remarks',
        sheetHeader: 'Action taken / Remarks',
        type: 'textarea',
        placeholder: 'Action taken / remarks...',
        syncLegacyField: 'deptRemarks',
      },
      {
        key: 'counsellingYN',
        label: 'Counselling needed',
        sheetHeader: 'Counselling needed',
        type: 'yn',
        syncLegacyField: 'counsellingRequired',
      },
      {
        key: 'transferRequestDept',
        label: 'Transfer to other dept',
        sheetHeader: 'Transfer to other dept',
        type: 'transfer',
        options: TRANSFER_DEPT_OPTIONS,
        syncLegacyField: 'transferRequestDept',
      },
      {
        key: 'transferReason',
        label: 'Reason for Transfer',
        sheetHeader: 'Reason for Transfer',
        type: 'text',
        placeholder: 'Reason for transfer...',
      },
    ],
  },
  'DSE': {
    slicerName: 'DSE',
    sheetTabName: 'DSE',
    fields: [
      {
        key: 'reAdmitted',
        label: 'Re-admitted',
        sheetHeader: 'Re-admitted',
        type: 'yn',
        syncLegacyField: 'status',
      },
      {
        key: 'actionTakenRemarks',
        label: 'Action taken / Remarks',
        sheetHeader: 'Action taken / Remarks',
        type: 'textarea',
        placeholder: 'Action taken / remarks...',
        syncLegacyField: 'deptRemarks',
      },
      {
        key: 'counsellingYN',
        label: 'Counselling needed',
        sheetHeader: 'Counselling needed',
        type: 'yn',
        syncLegacyField: 'counsellingRequired',
      },
      {
        key: 'transferRequestDept',
        label: 'Transfer to other dept',
        sheetHeader: 'Transfer to other dept',
        type: 'transfer',
        options: TRANSFER_DEPT_OPTIONS,
        syncLegacyField: 'transferRequestDept',
      },
      {
        key: 'transferReason',
        label: 'Reason for Transfer',
        sheetHeader: 'Reason for Transfer',
        type: 'text',
        placeholder: 'Reason for transfer...',
      },
    ],
  },
};

export function doesTransferMatchSlicer(transferVal: string, slicerName: string): boolean {
  const t = (transferVal || '').toLowerCase().trim();
  if (!t) return false;
  const s = slicerName.toLowerCase().trim();
  if (t === s) return true;
  if (s === 'dcpo' && (t.includes('child protection') || t.includes('dcpo'))) return true;
  if (s === 'social welfare' && t.includes('social welfare')) return true;
  if (s.includes('health') && t.includes('health')) return true;
  if (s.includes('labour') && (t.includes('labour') || t.includes('labor'))) return true;
  if (s.includes('fisheries') && t.includes('fisheries')) return true;
  if (s.includes('revenue') && t.includes('revenue')) return true;
  if (s === 'ddro' && t.includes('ddro')) return true;
  if (s === 'dse' && t.includes('dse')) return true;
  if (s.includes('ictc') && t.includes('ictc')) return true;
  return false;
}

export function normalizeYNValue(raw: string | undefined): string {
  const val = (raw || '').trim().toLowerCase();
  if (!val) return '';
  if (val === 'y' || val === 'yes' || val === 'true') return 'Yes';
  if (val === 'n' || val === 'no' || val === 'false') return 'No';
  return '';
}

export function normalizeDateInputValue(raw: string | undefined): string {
  const val = (raw || '').trim();
  if (!val) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  const dmy = val.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    const [, d, m, y] = dmy;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  const parsed = new Date(val);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return '';
}
