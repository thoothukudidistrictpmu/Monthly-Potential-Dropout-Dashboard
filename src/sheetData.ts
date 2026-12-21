// Shared Google Sheets Data Fetcher and Processor
// This module works in both Node.js (Vercel Serverless Functions / Express) and browser clients.

export const SPREADSHEET_ID = '1QaxFBlOUpkGU2ZraBCcUooFmgXVV4vVuN4WdionZUKk';

export const MONTH_TABS: Record<string, string> = {
  'Sep 2026': '419562693',
  'Sept 2026': '419562693',
  'Sep 26': '419562693',
  'Oct 2026': '161222471',
  'October 2026': '161222471',
  'Oct 26': '161222471',
  'Nov 2026': '1041272865',
  'November 2026': '1041272865',
  'Nov 26': '1041272865',
};

export const DEPARTMENT_TABS: Record<string, string> = {
  'Health Dept': '1239104642',
  'Fisheries Dept': '1845801931',
  'Labour Dept': '1379031011',
  'Social Welfare Dept': '901467472',
  'DCPO': '721880535',
  'Revenue Dept': '1062570814',
  'DDRO': '640272322',
  'DSE': '886749626',
  'ICTC Counsellors': '1900677371',
};

export const AVAILABLE_MONTHS = ['Oct 2026', 'Nov 2026'];

const MONTH_NAME_REGEX = /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i;

function getSheetFetchInit(noStore = false): RequestInit {
  const init: RequestInit = {};
  if (noStore) {
    init.cache = 'no-store';
  }
  if (typeof window === 'undefined') {
    init.headers = { 'User-Agent': 'Thoothukudi-Dropout-Dashboard/2.0' };
  }
  return init;
}

export async function fetchLiveMonthTabs(): Promise<{
  tabs: Record<string, string>;
  availableMonths: string[];
  departmentTabs: Record<string, string>;
}> {
  if (typeof window !== 'undefined') {
    return { tabs: MONTH_TABS, availableMonths: AVAILABLE_MONTHS, departmentTabs: DEPARTMENT_TABS };
  }
  try {
    const res = await fetch(
      `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/htmlview`,
      getSheetFetchInit(false)
    );
    if (!res.ok) {
      return { tabs: MONTH_TABS, availableMonths: AVAILABLE_MONTHS, departmentTabs: DEPARTMENT_TABS };
    }
    const html = await res.text();
    const regex = /items\.push\(\{name:\s*\"([^\"]+)\"[^}]*gid:\s*\"?([0-9]+)\"?/g;
    const tabs: Record<string, string> = { ...MONTH_TABS };
    const departmentTabs: Record<string, string> = { ...DEPARTMENT_TABS };
    const monthList: string[] = [];
    let match;

    const nonMonthKeywords = [
      'user and password',
      'dashboard',
      'category reference',
      'control room',
      'counsellor profiles',
      'health',
      'labour',
      'fisheries',
      'social welfare',
      'revenue',
      'dcpo',
      'ictc',
      'pad',
      'ddro',
      'dse',
      'lists',
    ];

    while ((match = regex.exec(html)) !== null) {
      const rawName = match[1].trim();
      const gid = match[2].trim();
      const lower = rawName.toLowerCase();

      if (nonMonthKeywords.some(keyword => lower.includes(keyword)) || !MONTH_NAME_REGEX.test(rawName)) {
        if (lower !== 'dcpo counsellors') {
          departmentTabs[rawName] = gid;
        }
        continue;
      }

      let stdName = rawName;
      if (/sep/i.test(rawName)) stdName = 'Sep 2026';
      else if (/oct/i.test(rawName)) stdName = 'Oct 2026';
      else if (/nov/i.test(rawName)) stdName = 'Nov 2026';
      else if (/dec/i.test(rawName)) stdName = 'Dec 2026';
      else if (/jan/i.test(rawName)) stdName = 'Jan 2027';

      tabs[rawName] = gid;
      tabs[stdName] = gid;
      if (!monthList.includes(stdName)) {
        monthList.push(stdName);
      }
    }

    if (monthList.length === 0) {
      monthList.push('Oct 2026', 'Nov 2026');
    }

    return { tabs, availableMonths: monthList, departmentTabs };
  } catch (err) {
    console.warn('Error fetching live tabs:', err);
    return { tabs: MONTH_TABS, availableMonths: AVAILABLE_MONTHS, departmentTabs: DEPARTMENT_TABS };
  }
}

// Department Guidelines from District Collector Category Reference
export const DEPT_GUIDELINES: Record<string, string> = {
  'Health Department': 'Students who are psychologically affected or need emotional support are to be given appropriate counselling. Two lists to be maintained: (i) willing to rejoin school and need counselling, (ii) not willing to rejoin and need counselling.',
  'Labour Department': 'Students identified by the Labour Department as unwilling to continue education are to be added to the Revenue Department list for further follow-up and intervention.',
  'DCPO': 'Caseload found high relative to available staff strength. Verified/corrected list needing Child Protection Dept intervention to be shared with District Child Protection Unit; remaining students added to Revenue Dept list.',
  'Social Welfare': 'Targeted adolescent girl support, early marriage prevention, and family welfare counseling through District Social Welfare officers.',
  'Fisheries Department': 'Potential dropout list downloaded from EMIS. 10 days given to BRC-level OoSC Coordinator to verify. Where interested, link students to ITI courses. Where dropout is linked to fishing occupation, inspect parents boats and issue notice where required.',
  'Revenue Department': 'Taluk-level administrative tracking, residential migration tracing, community certificate facilitation, and inter-departmental joint visits.',
  'DDRO': 'District Differently Abled Welfare Office: UDID card issuance, CWSN special assistance, and specialized bridge learning support.',
  'DSE': 'Directorate of School Education: Headmaster follow-up, school re-enrollment drives, and academic bridge support.',
};

export const DIVISION_BLOCKS: Record<string, string[]> = {
  'Kovilpatti': ['Kovilpatti', 'Kayathar', 'Vilathikulam', 'Pudur', 'Ottapidaram'],
  'Thoothukudi': ['Thoothukudi Urban', 'Thoothukudi Rural', 'Karunkulam', 'Srivaikundam'],
  'Tiruchendur': ['Thiruchenthur', 'Alwarthirunagari', 'Sathankulam', 'Udangudi'],
};

// Block to Taluk Mapping for Thoothukudi District
export const BLOCK_TO_TALUK_MAP: Record<string, string> = {
  'Thiruchenthur': 'Tiruchendur',
  'Tiruchendur': 'Tiruchendur',
  'Alwarthirunagari': 'Eral',
  'Sathankulam': 'Sathankulam',
  'Udangudi': 'Tiruchendur',
  'Kovilpatti': 'Kovilpatti',
  'Kayathar': 'Kayathar',
  'Vilathikulam': 'Vilathikulam',
  'Pudur': 'Vilathikulam',
  'Ottapidaram': 'Ottapidaram',
  'Thoothukudi Urban': 'Thoothukudi',
  'Thoothukudi Rural': 'Thoothukudi',
  'Karunkulam': 'Srivaikundam',
  'Srivaikundam': 'Srivaikundam',
};

// Credentials from Google Sheet 'User and Password' tab
export interface DepartmentCredential {
  departmentName: string;
  userId: string;
  password: string;
}

export const DEFAULT_DEPARTMENT_CREDENTIALS: Record<string, DepartmentCredential> = {
  'Health Department': { departmentName: 'Health Department', userId: 'health_dept', password: 'Heal@123' },
  'Labour Department': { departmentName: 'Labour Department', userId: 'labour_dept', password: 'Labo@123' },
  'DCPO': { departmentName: 'DCPO', userId: 'childprotection_dept', password: 'Chil@123' },
  'Social Welfare': { departmentName: 'Social Welfare Department', userId: 'socialwelfare_dept', password: 'Soci@123' },
  'Fisheries Department': { departmentName: 'Fisheries Department', userId: 'fisheries_dept', password: 'Fish@123' },
  'Revenue Department': { departmentName: 'Revenue Department', userId: 'revenue_dept', password: 'Reve@123' },
  'DDRO': { departmentName: 'DDRO', userId: 'ddro_dept', password: 'Ddro@123' },
  'DSE': { departmentName: 'DSE', userId: 'dse_dept', password: 'Dsep@123' },
  'ICTC Counsellors': { departmentName: 'ICTC Counsellors', userId: 'ictc_coun', password: 'ictc@123' },
};

export function matchDepartmentToSlicer(rawName: string): string | null {
  const clean = rawName.toLowerCase().trim();
  if (clean.includes('ictc') && (clean.includes('counsellor') || clean.includes('counselor'))) return 'ICTC Counsellors';
  if (clean === 'ictc') return 'ICTC Counsellors';
  if (clean.includes('health') || clean.includes('medical')) return 'Health Department';
  if (clean.includes('labour') || clean.includes('labor') || clean.includes('employ')) return 'Labour Department';
  if (clean.includes('child protection') || clean.includes('dcpo') || clean.includes('dcpu')) return 'DCPO';
  if (clean.includes('social welfare') || clean.includes('dsw')) return 'Social Welfare';
  if (clean.includes('fisher') || clean.includes('boat')) return 'Fisheries Department';
  if (clean.includes('revenue') || clean.includes('taluk')) return 'Revenue Department';
  if (clean.includes('ddro') || clean.includes('differently') || clean.includes('disabled') || clean.includes('cwsn')) return 'DDRO';
  if (clean.includes('dse') || clean.includes('school education') || clean.includes('education')) return 'DSE';
  return null;
}

export function parseCredentialsCSV(csvText: string): Record<string, DepartmentCredential> {
  const rows = parseCSV(csvText);
  const result: Record<string, DepartmentCredential> = { ...DEFAULT_DEPARTMENT_CREDENTIALS };
  if (!rows || rows.length < 2) return result;

  // Header row is index 0 ("Department Name", "User Id", "Password")
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 3) continue;
    const deptName = (row[0] || '').trim();
    const userId = (row[1] || '').trim();
    const password = (row[2] || '').trim();
    if (!deptName || !userId || !password) continue;

    const matchedSlicer = matchDepartmentToSlicer(deptName);
    if (matchedSlicer) {
      result[matchedSlicer] = { departmentName: deptName, userId, password };
    }
  }
  return result;
}

export async function fetchLiveCredentials(): Promise<Record<string, DepartmentCredential>> {
  try {
    const directUrl = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent('User and Password')}`;
    const res = await fetch(directUrl);
    if (!res.ok) {
      return DEFAULT_DEPARTMENT_CREDENTIALS;
    }
    const csv = await res.text();
    return parseCredentialsCSV(csv);
  } catch (err) {
    console.warn('Could not fetch live credentials, using default config:', err);
    return DEFAULT_DEPARTMENT_CREDENTIALS;
  }
}


// Helper to safely parse CSV with quoted cells containing commas/newlines
export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentVal = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (inQuotes && text[i + 1] === '"') {
        currentVal += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      currentRow.push(currentVal.trim());
      currentVal = '';
    } else if ((c === '\r' || c === '\n') && !inQuotes) {
      if (c === '\r' && text[i + 1] === '\n') i++;
      currentRow.push(currentVal.trim());
      currentVal = '';
      if (currentRow.some(col => col.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
    } else {
      currentVal += c;
    }
  }
  if (currentVal || currentRow.length > 0) {
    currentRow.push(currentVal.trim());
    if (currentRow.some(col => col.length > 0)) {
      rows.push(currentRow);
    }
  }
  return rows;
}

export interface StudentRecord {
  sNo: number;
  division: string;
  taluk: string;
  block: string;
  school: string;
  category: string;
  emisId: string;
  studentName: string;
  gender: string;
  std: string;
  sec: string;
  absentDays: string;
  address: string;
  contactNo: string;
  repeaterStatus: string;
  isRepeater: boolean;
  lineDept: string;
  dropoutReason: string;
  transferRequestDept: string;
  transferReason?: string;
  counsellingRequired: string;
  isCounsellingNeeded: boolean;
  counsellingBy: string;
  counsellorName: string;
  counsellingDate: string;
  status: string;
  isReEnrolled: boolean;
  isMigrated: boolean;
  isStatusNotUpdated: boolean;
  brteRemarks: string;
  deptRemarks: string;
  remarks: string;
  reAdmitted?: string;
  problemIdentification?: string;
  presentHealthSituation?: string;
  acuteOrChronic?: string;
  fitForSchool?: string;
  involvedInLabour?: string;
  involvedInFishing?: string;
  whereEmployed?: string;
  typeOfCounselling?: string;
  actionTakenRemarks?: string;
  counsellingYN?: string;
  deptTabValues?: Record<string, Record<string, string>>;
  customFields?: Record<string, string>;
}

export interface DepartmentAbstract {
  id: string;
  name: string;
  fullName: string;
  potentialDropout: number;
  repeaters: number;
  reEnrolled: number;
  counsellingNeeded: number;
  statusNotUpdated: number;
  migrated: number;
  students: StudentRecord[];
}

export interface TalukSummary {
  name: string;
  potentialDropout: number;
  repeaters: number;
  reEnrolled: number;
  counsellingNeeded: number;
  statusNotUpdated: number;
  migrated: number;
  students: StudentRecord[];
}

export interface DashboardPayload {
  selectedMonth: string;
  availableMonths: string[];
  availableHeaders?: string[];
  summary: {
    potentialDropout: number;
    readmitted: number;
    migrated: number;
    repeaters: number;
    reEnrolled: number;
    counsellingNeeded: number;
    statusNotUpdated: number;
  };
  charts: {
    blockWise: Array<{ name: string; count: number }>;
    lineDepartment: Array<{ name: string; count: number; fullName: string }>;
    classWise: Array<{ name: string; value: number; count: number; boys: number; girls: number; total: number; sortOrder: number }>;
  };
  blockData: Array<{ name: string; count: number }>;
  lineDepartmentData: Array<{ name: string; count: number; fullName: string }>;
  classData: Array<{ name: string; value: number; count: number; boys: number; girls: number; total: number; sortOrder: number }>;
  students: StudentRecord[];
  departments: Array<{
    id: string;
    name: string;
    guideline: string;
    count: number;
    potentialDropout: number;
    repeaters: number;
    reEnrolled: number;
    counsellingNeeded: number;
    statusNotUpdated: number;
    migrated: number;
    students: StudentRecord[];
  }>;
  allLineDepartmentsAbstract: DepartmentAbstract[];
  talukSummaries: TalukSummary[];
  divisions: Array<{
    name: string;
    totalStudents: number;
    repeaters: number;
    reEnrolled: number;
    counsellingNeeded: number;
    blocks: Array<{
      name: string;
      count: number;
      repeaters: number;
      reEnrolled: number;
      counsellingNeeded: number;
    }>;
  }>;
  studentsCount: number;
  lastRefreshedAt?: string;
  credentials?: Record<string, DepartmentCredential>;
}

export function processSheetCSV(csvText: string, month: string): DashboardPayload {
  const rows = parseCSV(csvText);

  if (rows.length < 2) {
    const blockData = [
      'Kovilpatti', 'Kayathar', 'Vilathikulam', 'Pudur', 'Ottapidaram',
      'Thoothukudi Urban', 'Thoothukudi Rural', 'Karunkulam', 'Srivaikundam',
      'Thiruchenthur', 'Alwarthirunagari', 'Sathankulam', 'Udangudi'
    ].map(name => ({ name, count: 0 }));

    const lineDepartmentData = [
      'Health Department', 'Labour Department', 'DCPO', 'Social Welfare',
      'Fisheries Department', 'Revenue Department', 'DDRO', 'DSE', 'ICTC Counsellors'
    ].map(name => ({ name, count: 0, fullName: name }));

    const classData = Array.from({ length: 12 }, (_, idx) => ({
      name: `Class ${idx + 1}`,
      value: 0,
      count: 0,
      boys: 0,
      girls: 0,
      total: 0,
      sortOrder: idx + 1,
    }));

    return {
      selectedMonth: month,
      availableMonths: AVAILABLE_MONTHS,
      summary: {
        potentialDropout: 0,
        readmitted: 0,
        migrated: 0,
        repeaters: 0,
        reEnrolled: 0,
        counsellingNeeded: 0,
        statusNotUpdated: 0,
      },
      charts: {
        blockWise: blockData,
        lineDepartment: lineDepartmentData,
        classWise: classData,
      },
      blockData,
      lineDepartmentData,
      classData,
      students: [],
      departments: lineDepartmentData.map(d => ({
        id: d.name,
        name: d.name,
        guideline: DEPT_GUIDELINES[d.name] || '',
        count: 0,
        potentialDropout: 0,
        repeaters: 0,
        reEnrolled: 0,
        counsellingNeeded: 0,
        statusNotUpdated: 0,
        migrated: 0,
        students: [],
      })),
      allLineDepartmentsAbstract: lineDepartmentData.map(d => ({
        id: d.name,
        name: d.name,
        fullName: d.name,
        guideline: DEPT_GUIDELINES[d.name] || '',
        potentialDropout: 0,
        repeaters: 0,
        reEnrolled: 0,
        counsellingNeeded: 0,
        statusNotUpdated: 0,
        migrated: 0,
        students: [],
      })),
      talukSummaries: [],
      divisions: [
        { name: 'Kovilpatti', totalStudents: 0, repeaters: 0, reEnrolled: 0, counsellingNeeded: 0, blocks: [] },
        { name: 'Thoothukudi', totalStudents: 0, repeaters: 0, reEnrolled: 0, counsellingNeeded: 0, blocks: [] },
        { name: 'Tiruchendur', totalStudents: 0, repeaters: 0, reEnrolled: 0, counsellingNeeded: 0, blocks: [] },
      ],
      studentsCount: 0,
      lastRefreshedAt: new Date().toISOString(),
    };
  }

  // Auto-detect header row (supports Row 0 headers like Oct 2026 and Row 1 headers below a title banner like Nov 2026)
  let headerRowIdx = 0;
  for (let r = 0; r < Math.min(rows.length, 5); r++) {
    const joined = (rows[r] || []).map(c => (c || '').toLowerCase().trim()).join(' | ');
    if (joined.includes('student name') || joined.includes('emis_id') || joined.includes('emis id')) {
      headerRowIdx = r;
      break;
    }
  }
  const headers = rows[headerRowIdx] || [];

  // Helper to dynamically find column indices by header text with exact match priority
  const getColIdx = (exactMatches: string[], partialKeywords: string[], fallback: number): number => {
    // 1. Exact match (case-insensitive, trimmed)
    for (let c = 0; c < headers.length; c++) {
      const h = (headers[c] || '').trim().toLowerCase();
      if (exactMatches.some(m => h === m.toLowerCase())) {
        return c;
      }
    }
    // 2. Substring with full phrase
    for (let c = 0; c < headers.length; c++) {
      const h = (headers[c] || '').trim().toLowerCase();
      if (exactMatches.some(m => h.includes(m.toLowerCase()))) {
        return c;
      }
    }
    // 3. Partial keywords
    for (let c = 0; c < headers.length; c++) {
      const h = (headers[c] || '').trim().toLowerCase();
      if (partialKeywords.some(k => h.includes(k.toLowerCase()))) {
        return c;
      }
    }
    return fallback;
  };

  // Exact mappings aligned with the user's updated sheet:
  // Col A (0): Tracker S.No
  // Col B (1): Division Name
  // Col C (2): Taluk Name
  // Col D (3): Block Name
  // Col E (4): School Name
  // Col F (5): Student Name
  // Col G (6): Category
  // Col H (7): EMIS_ID
  // Col I (8): Gender ("M" / "F")
  // Col J (9): Std
  // Col K (10): Sec
  // Col L (11): Absent Days
  // Col M (12): Address
  // Col N (13): Contact No
  // Col O (14): Repeater or Not
  // Col P (15): Line Department
  // Col Q (16): Dropout Reason
  // Col R (17): Request to Transfer Department
  // Col S (18): Counselling Required
  // Col T (19): Counselling By
  // Col U (20): Counsellor Name (NEW Col U)
  // Col V (21): Counselling given date (NEW Col V)
  // Col W (22): Present Status (NEW Col W - Re-enrolled in school, Dropped out, Migrated, etc.)
  // Col X (23): BRTE / HM REMARKS ( CASE STUDY )
  // Col Y (24): Department / Counsellors Remarks

  const sNoIdx = getColIdx(['s.no', 'sno', 'sl.no', 'tracker s.no', 'potential dropout tracker s.no'], ['tracker', 'serial', 's.no'], 0);
  const divisionIdx = getColIdx(['division name', 'division', 'revenue division'], ['division'], 1);
  const talukIdx = getColIdx(['taluk name', 'taluk', 'revenue taluk'], ['taluk'], 2);
  const blockIdx = getColIdx(['block name', 'educational block', 'block'], ['block'], 3);
  const schoolIdx = getColIdx(['school name', 'school'], ['school'], 4);
  const nameIdx = getColIdx(['student name', 'name of the student', 'student_name'], ['student name', 'student'], 5);
  const categoryIdx = getColIdx(['category', 'school category'], ['category'], 6);
  const emisIdx = getColIdx(['emis_id', 'emis id', 'emis number', 'emis'], ['emis'], 7);
  const genderIdx = getColIdx(['gender', 'sex'], ['gender'], 8);
  const stdIdx = getColIdx(['std', 'standard', 'class', 'grade'], ['std', 'standard'], 9);
  const secIdx = getColIdx(['sec', 'section'], ['section', 'sec'], 10);
  const absentDaysIdx = getColIdx(['absent days', 'absent_days', 'days absent', 'absent'], ['absent'], 11);
  const addressIdx = getColIdx(['address', 'residential address'], ['address'], 12);
  const contactIdx = getColIdx(['contact no', 'contact number', 'phone', 'mobile'], ['contact', 'phone'], 13);
  const repeaterIdx = getColIdx(['repeater or not', 'repeater status', 'repeater'], ['repeater'], 14);
  const lineDeptIdx = getColIdx(['line department', 'line dept'], ['department', 'dept'], 17);
  const dropoutReasonIdx = getColIdx(['dropout reason', 'reason for dropout'], ['dropout reason', 'reason'], 15);
  const transferDeptIdx = getColIdx(['request to transfer department', 'transfer to other dept', 'request to transfer', 'transfer department', 'transfer to department', 'transfer dept', 'request to change cases'], ['transfer'], -1);
  const transferReasonIdx = getColIdx(['reason for transfer', 'transfer reason'], ['reason for transfer'], -1);
  const counsellingIdx = getColIdx(['counselling required', 'counsellingrequired', 'counselling needed', 'counselling\nrequired', 'counselling', 'counsellor'], ['counselling required', 'counsellingrequired'], 16);
  const counsellingByIdx = getColIdx(['counselling by', 'counselled by'], ['counselling by'], -1);
  const counsellorNameIdx = getColIdx(['counsellor name', 'counselor name'], ['counsellor name', 'counselor name'], -1);
  const counsellingDateIdx = getColIdx(['date of counselling', 'counselling given date', 'counselling date', 'counseling date', 'date of counseling'], ['date of counselling', 'counselling given date', 'counselling date'], -1);
  const statusIdx = getColIdx(['present status', 'status', 'current status'], ['present status', 'status'], -1);
  const brteRemarksIdx = getColIdx(['brte / hm remarks ( case study)', 'brte / hm remarks (case study)', 'brte / hm remarks', 'brte remarks', 'case study', 'hm remarks'], ['brte', 'case study'], -1);
  const deptRemarksIdx = getColIdx(['action taken / remarks', 'department / counsellors remarks', 'department remarks', 'counsellors remarks', 'counsellor remarks'], ['action taken', 'department / counsellors', 'counsellor remarks', 'counsellors remarks'], -1);
  const reAdmittedIdx = getColIdx(['re-admitted', 'readmitted', 're admitted'], ['re-admitted', 'readmitted'], -1);
  const problemIdentIdx = getColIdx(['health issue/ diagnosis', 'health issue / diagnosis', 'health issue', 'problem identification'], ['health issue', 'diagnosis', 'problem identification'], -1);
  const presentHealthIdx = getColIdx(['present health', 'present health situation'], ['present health'], -1);
  const acuteOrChronicIdx = getColIdx(['whether acute / chronic', 'whether acute/ chronic', 'whether acute/chronic', 'acute / chronic', 'acute/chronic', 'acute or chronic'], ['acute', 'chronic'], -1);
  const fitForSchoolIdx = getColIdx(['fit for school'], ['fit for school'], -1);
  const involvedLabourIdx = getColIdx(['involved in labour or employment', 'involved in labour'], ['involved in labour'], -1);
  const involvedFishingIdx = getColIdx(['involved in fishing'], ['involved in fishing'], -1);
  const whereEmployedIdx = getColIdx(['where employed'], ['where employed'], -1);
  const typeOfCounsellingIdx = getColIdx(['type of counselling'], ['type of counselling'], -1);
  const remarksIdx = deptRemarksIdx;

  const knownIndices = new Set([
    sNoIdx, divisionIdx, talukIdx, blockIdx, schoolIdx, categoryIdx, emisIdx,
    nameIdx, genderIdx, stdIdx, secIdx, absentDaysIdx, addressIdx, contactIdx, repeaterIdx,
    lineDeptIdx, dropoutReasonIdx, transferDeptIdx, transferReasonIdx, counsellingIdx, counsellingByIdx,
    counsellorNameIdx, counsellingDateIdx, statusIdx, brteRemarksIdx, deptRemarksIdx, remarksIdx,
    reAdmittedIdx, problemIdentIdx, presentHealthIdx, acuteOrChronicIdx, fitForSchoolIdx,
    involvedLabourIdx, involvedFishingIdx, whereEmployedIdx, typeOfCounsellingIdx,
  ].filter(idx => idx >= 0));

  const students: StudentRecord[] = [];
  const blockCounts: Record<string, number> = {};
  const classCounts: Record<string, { total: number; boys: number; girls: number }> = {};
  const deptList = [
    'Health Department',
    'Labour Department',
    'DCPO',
    'Social Welfare',
    'Fisheries Department',
    'Revenue Department',
    'DDRO',
    'DSE',
    'ICTC Counsellors'
  ];

  let totalRepeaters = 0;
  let totalReadmitted = 0;
  let totalMigrated = 0;
  let totalCounsellingNeeded = 0;
  let totalStatusNotUpdated = 0;

  // Data rows
  for (let i = headerRowIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    const sNo = r[sNoIdx] || '';
    const blockRaw = r[blockIdx] || '';
    const studentName = (r[nameIdx] || '').trim();

    // Valid student check (must have student name or block populated)
    if (!studentName && !blockRaw) continue;

    // Normalize block name
    let block = blockRaw.trim();
    if (block === 'Alwarthirunagar') block = 'Alwarthirunagari';
    if (!block) block = 'Unassigned';

    blockCounts[block] = (blockCounts[block] || 0) + 1;

    // Class / Standard
    const rawStd = (r[stdIdx] || '').trim();
    const stdNum = parseInt(rawStd, 10);
    const stdKey = stdNum ? `Class ${stdNum}` : rawStd ? `Class ${rawStd}` : 'Other';
    
    // Gender check: Take M as Male and F as Female
    const rawGender = (r[genderIdx] || '').trim();
    let gender = rawGender;
    const gUpper = rawGender.toUpperCase();
    if (gUpper === 'M' || gUpper === 'MALE' || gUpper === 'BOY') {
      gender = 'Male';
    } else if (gUpper === 'F' || gUpper === 'FEMALE' || gUpper === 'GIRL') {
      gender = 'Female';
    } else if (!gender) {
      gender = '-';
    }

    const isGirl = gender === 'Female';
    if (!classCounts[stdKey]) {
      classCounts[stdKey] = { total: 0, boys: 0, girls: 0 };
    }
    classCounts[stdKey].total++;
    if (isGirl) {
      classCounts[stdKey].girls++;
    } else {
      classCounts[stdKey].boys++;
    }

    // Repeater or Not (Col O / repeaterIdx)
    const repeaterVal = (r[repeaterIdx] || '').trim();
    const nLower = repeaterVal.toLowerCase();
    const isRepeater = nLower === 'repeater' || (nLower.includes('repeater') && !nLower.includes('not'));
    if (isRepeater) totalRepeaters++;

    // Present Status / Re-enrolled (Col W / statusIdx)
    const statusVal = (r[statusIdx] || '').trim();
    const rLower = statusVal.toLowerCase();
    const cleanStatus = rLower.replace(/[\s\-_]+/g, '');
    const normalizedStatus = rLower.replace(/\./g, '').replace(/[\-_]+/g, ' ').replace(/\s+/g, ' ').trim();
    const remarksVal = (r[remarksIdx] || '').toLowerCase();
    
    // Check for re-enrolled status taking details directly from Col W
    const isReEnrolled = 
      cleanStatus.includes('reenroll') || 
      cleanStatus.includes('readmit') || 
      cleanStatus.includes('rejoin') ||
      rLower.includes('re-enroll') ||
      rLower.includes('re - enroll') ||
      rLower.includes('re -enrolled') ||
      rLower.includes('re- enrolled') ||
      rLower.includes('re enrolled') ||
      rLower.includes('reenrolled') ||
      rLower.includes('readmitted') ||
      normalizedStatus.includes('admitted in iti') ||
      normalizedStatus.includes('admitted in polytechnic') ||
      normalizedStatus.includes('admitted in other course') ||
      /\badmitted\s+(?:in|to)\s+(?:iti|polytechnic|other\s+courses?)\b/.test(normalizedStatus);

    if (isReEnrolled || remarksVal.includes('readmit') || remarksVal.includes('re-enroll')) {
      totalReadmitted++;
    }

    const isMigratedToOtherBlock = rLower.includes('other block');
    const isMigrated = !isMigratedToOtherBlock && rLower.includes('migrat');
    if (isMigrated) {
      totalMigrated++;
    }

    const isStatusNotUpdated = !statusVal || 
      rLower === 'not updated' || 
      rLower === 'status not updated' || 
      rLower === 'open' || 
      rLower.includes('pending') ||
      rLower === 'active verification';
    if (isStatusNotUpdated && !isReEnrolled && !isMigrated) {
      totalStatusNotUpdated++;
    }

    // Counselling Needed (Col S / counsellingIdx)
    const counsellingVal = (r[counsellingIdx] || '').trim();
    const qLower = counsellingVal.toLowerCase();
    const isCounsellingNeeded = qLower === 'yes' || 
      qLower === 'required' || 
      qLower === 'true' || 
      qLower.includes('yes') || 
      qLower.includes('need') || 
      qLower.includes('counsel');
    if (isCounsellingNeeded) {
      totalCounsellingNeeded++;
    }

    // Line Department (Col P / lineDeptIdx)
    const lineDeptRaw = (r[lineDeptIdx] || '').trim();
    let assignedDept = 'Unassigned';
    if (lineDeptRaw) {
      const clean = lineDeptRaw.toLowerCase();
      if (clean.includes('health') || clean.includes('medical')) assignedDept = 'Health Department';
      else if (clean.includes('labour') || clean.includes('labor') || clean.includes('employ')) assignedDept = 'Labour Department';
      else if (clean.includes('dcpo') || clean.includes('child protect')) assignedDept = 'DCPO';
      else if (clean.includes('social welfare') || clean.includes('dsw')) assignedDept = 'Social Welfare';
      else if (clean.includes('fisher') || clean.includes('boat')) assignedDept = 'Fisheries Department';
      else if (clean.includes('revenue') || clean.includes('taluk')) assignedDept = 'Revenue Department';
      else if (clean.includes('ddro') || clean.includes('differently') || clean.includes('disabled') || clean.includes('cwsn')) assignedDept = 'DDRO';
      else if (clean.includes('dse') || clean.includes('school education') || clean.includes('education dept')) assignedDept = 'DSE';
      else if (clean.includes('ictc')) assignedDept = 'ICTC Counsellors';
      else {
        for (const deptKey of deptList) {
          const keyLower = deptKey.toLowerCase();
          const shortKey = keyLower.replace(' department', '');
          if (clean === keyLower || clean === shortKey || clean.includes(shortKey) || keyLower.includes(clean)) {
            assignedDept = deptKey;
            break;
          }
        }
      }
    }

    // Determine Division from Col B / divisionIdx or Block
    const divisionCol = (r[divisionIdx] || '').trim();
    let division = 'Thoothukudi';
    if (divisionCol) {
      const divLower = divisionCol.toLowerCase();
      if (divLower.includes('kovilpatti') || divLower.includes('1')) {
        division = 'Kovilpatti';
      } else if (divLower.includes('tiruchendur') || divLower.includes('thiruchen') || divLower.includes('3')) {
        division = 'Tiruchendur';
      } else if (divLower.includes('thoothukudi') || divLower.includes('tuticorin') || divLower.includes('thootukudi') || divLower.includes('2')) {
        division = 'Thoothukudi';
      } else {
        division = divisionCol;
      }
    } else {
      if (DIVISION_BLOCKS['Kovilpatti']?.includes(block)) {
        division = 'Kovilpatti';
      } else if (DIVISION_BLOCKS['Tiruchendur']?.includes(block)) {
        division = 'Tiruchendur';
      } else {
        division = 'Thoothukudi';
      }
    }

    // Determine Taluk from Col C / talukIdx or fallback via block mapping
    const rawTaluk = (r[talukIdx] || '').trim();
    const taluk = rawTaluk || BLOCK_TO_TALUK_MAP[block] || (division + ' Taluk');

    // Collect any extra custom columns that user might add in reference sheet
    const customFields: Record<string, string> = {};
    for (let c = 0; c < r.length; c++) {
      if (!knownIndices.has(c) && headers[c] && (headers[c].trim().length > 0)) {
        const headerName = headers[c].trim();
        customFields[headerName] = (r[c] || '').trim();
      }
    }

    const rawReAdmitted = reAdmittedIdx >= 0 ? (r[reAdmittedIdx] || '').trim() : '';
    const reAdmittedLower = rawReAdmitted.toLowerCase();
    const derivedReAdmitted =
      reAdmittedLower === 'y' || reAdmittedLower === 'yes'
        ? 'Yes'
        : reAdmittedLower === 'n' || reAdmittedLower === 'no'
        ? 'No'
        : isReEnrolled
        ? 'Yes'
        : rLower === 'dropped out' || rLower === 'not willing to rejoin'
        ? 'No'
        : '';

    const derivedCounsellingYN =
      qLower === 'y' || qLower === 'yes' || isCounsellingNeeded
        ? 'Yes'
        : qLower === 'n' || qLower === 'no'
        ? 'No'
        : '';

    const rawTransfer = transferDeptIdx >= 0 ? (r[transferDeptIdx] || '').trim() : '';
    const normalizedTransfer = /district child protection/i.test(rawTransfer) ? 'DCPO' : rawTransfer;
    const toYesNo = (rawVal: string) => {
      const c = rawVal.trim().toLowerCase();
      if (c === 'y' || c === 'yes') return 'Yes';
      if (c === 'n' || c === 'no') return 'No';
      return rawVal.trim();
    };

    students.push({
      sNo: parseInt(sNo, 10) || students.length + 1,
      division,
      taluk,
      block,
      school: r[schoolIdx] || 'Government School',
      category: r[categoryIdx] || 'School',
      emisId: r[emisIdx] || '',
      studentName,
      gender,
      std: rawStd || '-',
      sec: r[secIdx] || '-',
      absentDays: r[absentDaysIdx] || '-',
      address: r[addressIdx] || '-',
      contactNo: r[contactIdx] || '-',
      repeaterStatus: repeaterVal || 'Not updated',
      isRepeater,
      lineDept: assignedDept,
      dropoutReason: (r[dropoutReasonIdx] || '').trim(),
      transferRequestDept: normalizedTransfer,
      transferReason: transferReasonIdx >= 0 ? (r[transferReasonIdx] || '').trim() : '',
      counsellingRequired: counsellingVal || 'No',
      isCounsellingNeeded,
      counsellingBy: counsellingByIdx >= 0 ? (r[counsellingByIdx] || '').trim() : '',
      counsellorName: counsellorNameIdx >= 0 ? (r[counsellorNameIdx] || '').trim() : '',
      counsellingDate: counsellingDateIdx >= 0 ? (r[counsellingDateIdx] || '').trim() : '',
      status: statusVal || 'Status Not Updated',
      isReEnrolled,
      isMigrated,
      isStatusNotUpdated,
      brteRemarks: (r[brteRemarksIdx] || '').trim(),
      deptRemarks: (r[deptRemarksIdx] || '').trim(),
      remarks: (r[deptRemarksIdx] || '').trim(),
      reAdmitted: derivedReAdmitted,
      problemIdentification: problemIdentIdx >= 0 ? (r[problemIdentIdx] || '').trim() : '',
      presentHealthSituation: presentHealthIdx >= 0 ? (r[presentHealthIdx] || '').trim() : '',
      acuteOrChronic: acuteOrChronicIdx >= 0 ? (() => {
        const raw = (r[acuteOrChronicIdx] || '').trim();
        if (/acute/i.test(raw)) return 'Acute';
        if (/chronic/i.test(raw)) return 'Chronic';
        return raw;
      })() : '',
      fitForSchool: fitForSchoolIdx >= 0 ? toYesNo(r[fitForSchoolIdx] || '') : '',
      involvedInLabour: involvedLabourIdx >= 0 ? toYesNo(r[involvedLabourIdx] || '') : '',
      involvedInFishing: involvedFishingIdx >= 0 ? toYesNo(r[involvedFishingIdx] || '') : '',
      whereEmployed: whereEmployedIdx >= 0 ? (r[whereEmployedIdx] || '').trim() : '',
      typeOfCounselling: typeOfCounsellingIdx >= 0 ? (r[typeOfCounsellingIdx] || '').trim() : '',
      actionTakenRemarks: (r[deptRemarksIdx] || '').trim(),
      counsellingYN: derivedCounsellingYN,
      customFields: Object.keys(customFields).length > 0 ? customFields : undefined,
    });
  }

  // Convert block counts to sorted array for bar chart
  const blockData = Object.entries(blockCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  // Line Department counts
  const deptCounts: Record<string, number> = {};
  deptList.forEach(d => { deptCounts[d] = 0; });
  students.forEach(s => {
    if (deptCounts[s.lineDept] !== undefined) {
      deptCounts[s.lineDept]++;
    }
  });

  const ictcCount = students.filter(
    s =>
      s.lineDept === 'ICTC Counsellors' ||
      (s.counsellingBy || '').toLowerCase().includes('ictc') ||
      /ictc/i.test(s.transferRequestDept || '')
  ).length;

  const lineDepartmentData = [
    { name: 'DCPO', count: deptCounts['DCPO'], fullName: 'District Child Protection Unit (DCPO)' },
    { name: 'Revenue', count: deptCounts['Revenue Department'], fullName: 'Revenue Department' },
    { name: 'Health', count: deptCounts['Health Department'], fullName: 'Health Department' },
    { name: 'Fisheries', count: deptCounts['Fisheries Department'], fullName: 'Fisheries Department' },
    { name: 'Labour', count: deptCounts['Labour Department'], fullName: 'Labour Department' },
    { name: 'Social Welfare', count: deptCounts['Social Welfare'], fullName: 'Social Welfare Department' },
    { name: 'DDRO', count: deptCounts['DDRO'], fullName: 'District Differently Abled Welfare Office' },
    { name: 'DSE', count: deptCounts['DSE'], fullName: 'Directorate of School Education' },
    { name: 'ICTC', count: ictcCount, fullName: 'ICTC Counsellors' },
  ];

  // Convert class counts to array for bar chart (ordered Std 1 to 12) with Boys and Girls differentiation
  const classData = Object.entries(classCounts)
    .map(([name, item]) => ({
      name,
      value: item.total,
      count: item.total,
      total: item.total,
      boys: item.boys,
      girls: item.girls,
      sortOrder: parseInt(name.replace('Class ', ''), 10) || 99,
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  // Division breakdowns with Repeaters (Col N) and Re-Enrolled (Col R)
  const divisionSummary = ['Kovilpatti', 'Thoothukudi', 'Tiruchendur'].map((divName) => {
    const blocks = DIVISION_BLOCKS[divName] || [];
    const divStudents = students.filter(s => s.division === divName || blocks.includes(s.block));
    const divRepeaters = divStudents.filter(s => s.isRepeater).length;
    const divReEnrolled = divStudents.filter(s => s.isReEnrolled).length;
    const divCounselling = divStudents.filter(s => s.isCounsellingNeeded).length;
    const blockList = blocks.map(b => {
      const bStudents = divStudents.filter(s => s.block === b);
      return {
        name: b,
        count: blockCounts[b] || 0,
        repeaters: bStudents.filter(s => s.isRepeater).length,
        reEnrolled: bStudents.filter(s => s.isReEnrolled).length,
        counsellingNeeded: bStudents.filter(s => s.isCounsellingNeeded).length,
      };
    });
    return {
      name: divName,
      totalStudents: divStudents.length,
      repeaters: divRepeaters,
      reEnrolled: divReEnrolled,
      counsellingNeeded: divCounselling,
      blocks: blockList,
    };
  });

  // Build All Line Departments Abstract
  const allLineDepartmentsAbstract: DepartmentAbstract[] = deptList.map(deptName => {
    const deptStudents =
      deptName === 'ICTC Counsellors'
        ? students.filter(
            s =>
              s.lineDept === 'ICTC Counsellors' ||
              (s.counsellingBy || '').toLowerCase().includes('ictc') ||
              /ictc/i.test(s.transferRequestDept || '')
          )
        : students.filter(s => s.lineDept === deptName);
    return {
      id: deptName.toLowerCase().replace(/\s+/g, '-'),
      name: deptName,
      fullName: deptName,
      potentialDropout: deptStudents.length,
      repeaters: deptStudents.filter(s => s.isRepeater).length,
      reEnrolled: deptStudents.filter(s => s.isReEnrolled).length,
      counsellingNeeded: deptStudents.filter(s => s.isCounsellingNeeded).length,
      statusNotUpdated: deptStudents.filter(s => s.isStatusNotUpdated).length,
      migrated: deptStudents.filter(s => s.isMigrated).length,
      students: deptStudents,
    };
  });

  // Department detail objects
  const departments = allLineDepartmentsAbstract.map(abs => ({
    id: abs.id,
    name: abs.name,
    guideline: DEPT_GUIDELINES[abs.name] || '',
    count: abs.potentialDropout,
    potentialDropout: abs.potentialDropout,
    repeaters: abs.repeaters,
    reEnrolled: abs.reEnrolled,
    counsellingNeeded: abs.counsellingNeeded,
    statusNotUpdated: abs.statusNotUpdated,
    migrated: abs.migrated,
    students: abs.students,
  }));

  // Taluk-wise summary for Revenue Department
  const talukMap: Record<string, StudentRecord[]> = {};
  students.forEach(s => {
    const t = s.taluk || 'Unassigned Taluk';
    if (!talukMap[t]) talukMap[t] = [];
    talukMap[t].push(s);
  });

  const talukSummaries: TalukSummary[] = Object.entries(talukMap)
    .map(([talukName, tStudents]) => ({
      name: talukName,
      potentialDropout: tStudents.length,
      repeaters: tStudents.filter(s => s.isRepeater).length,
      reEnrolled: tStudents.filter(s => s.isReEnrolled).length,
      counsellingNeeded: tStudents.filter(s => s.isCounsellingNeeded).length,
      statusNotUpdated: tStudents.filter(s => s.isStatusNotUpdated).length,
      migrated: tStudents.filter(s => s.isMigrated).length,
      students: tStudents,
    }))
    .sort((a, b) => b.potentialDropout - a.potentialDropout);

  return {
    selectedMonth: month,
    availableMonths: AVAILABLE_MONTHS,
    summary: {
      potentialDropout: students.length,
      readmitted: totalReadmitted,
      migrated: totalMigrated,
      repeaters: totalRepeaters,
      reEnrolled: totalReadmitted,
      counsellingNeeded: totalCounsellingNeeded,
      statusNotUpdated: totalStatusNotUpdated,
    },
    charts: {
      blockWise: blockData,
      lineDepartment: lineDepartmentData,
      classWise: classData,
    },
    blockData,
    lineDepartmentData,
    classData,
    students,
    departments,
    allLineDepartmentsAbstract,
    talukSummaries,
    divisions: divisionSummary,
    availableHeaders: headers.map(h => (h || '').trim()).filter(Boolean),
    studentsCount: students.length,
    lastRefreshedAt: new Date().toISOString(),
  };
}

function normalizeMonthToken(raw: string): string {
  const clean = (raw || '').trim().toLowerCase();
  if (!clean) return '';
  if (/\bsep(?:t(?:ember)?)?\b/.test(clean)) return 'sep';
  if (/\boct(?:ober)?\b/.test(clean)) return 'oct';
  if (/\bnov(?:ember)?\b/.test(clean)) return 'nov';
  if (/\bdec(?:ember)?\b/.test(clean)) return 'dec';
  if (/\bjan(?:uary)?\b/.test(clean)) return 'jan';
  if (/\bfeb(?:ruary)?\b/.test(clean)) return 'feb';
  if (/\bmar(?:ch)?\b/.test(clean)) return 'mar';
  if (/\bapr(?:il)?\b/.test(clean)) return 'apr';
  if (/\bmay\b/.test(clean)) return 'may';
  if (/\bjun(?:e)?\b/.test(clean)) return 'jun';
  if (/\bjul(?:y)?\b/.test(clean)) return 'jul';
  if (/\baug(?:ust)?\b/.test(clean)) return 'aug';
  return '';
}

export async function fetchAndMergeDepartmentTabs(
  payload: DashboardPayload,
  departmentTabs: Record<string, string> = DEPARTMENT_TABS
): Promise<DashboardPayload> {
  if (!payload || !Array.isArray(payload.students) || payload.students.length === 0) {
    return payload;
  }

  const entries = Object.entries(departmentTabs).filter(([, gid]) => Boolean(gid));
  if (entries.length === 0) return payload;

  const targetMonthToken = normalizeMonthToken(payload.selectedMonth || '');

  try {
    const tabCSVs = await Promise.all(
      entries.map(async ([tabName, gid]) => {
        try {
          const ts = Date.now();
          const fetchInit = getSheetFetchInit(true);
          let res = await fetch(
            `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${gid}&_ts=${ts}`,
            fetchInit
          );
          if (!res.ok && typeof window === 'undefined') {
            res = await fetch(
              `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&gid=${gid}&_ts=${ts}`,
              fetchInit
            );
          }
          if (!res.ok) return { tabName, csv: '' };
          return { tabName, csv: await res.text() };
        } catch {
          return { tabName, csv: '' };
        }
      })
    );

    const byEmis = new Map<string, StudentRecord>();
    const byName = new Map<string, StudentRecord>();
    for (const st of payload.students) {
      if (st.emisId) byEmis.set(st.emisId.trim(), st);
      if (st.studentName) byName.set(st.studentName.trim().toLowerCase(), st);
    }

    for (const { tabName, csv } of tabCSVs) {
      if (!csv || !csv.trim()) continue;
      const rows = parseCSV(csv);
      if (rows.length < 2) continue;

      let currentSectionMonth = '';
      let activeIndices: Record<string, number> | null = null;
      const isCounsellorTab = /counsellor|^pad$/i.test(tabName.trim());

      const buildIndices = (headerRow: string[]): Record<string, number> => {
        const headers = headerRow.map(h => (h || '').trim().toLowerCase());
        const findIdx = (names: string[]): number => {
          for (const n of names) {
            const i = headers.indexOf(n);
            if (i !== -1) return i;
          }
          for (const n of names) {
            const i = headers.findIndex(h => h.includes(n));
            if (i !== -1) return i;
          }
          return -1;
        };
        return {
          emisIdx: findIdx(['emis_id', 'emis id', 'emis']),
          nameIdx: findIdx(['student name', 'name of the student']),
          reAdmittedIdx: findIdx(['re-admitted', 'readmitted', 're admitted']),
          problemIdx: findIdx(['health issue/ diagnosis', 'health issue / diagnosis', 'health issue', 'problem identification']),
          healthIdx: findIdx(['present health', 'present health situation']),
          acuteChronicIdx: findIdx(['whether acute / chronic', 'whether acute/ chronic', 'whether acute/chronic', 'acute / chronic', 'acute/chronic', 'acute or chronic']),
          fitIdx: findIdx(['fit for school']),
          labourIdx: findIdx(['involved in labour or employment', 'involved in labour']),
          fishingIdx: findIdx(['involved in fishing']),
          whereIdx: findIdx(['where employed']),
          typeCounselIdx: findIdx(['type of counselling']),
          counselIdx: findIdx(['counselling needed', 'counselling required', 'counselling', 'counsellor required', 'counsellor']),
          transferIdx: findIdx(['transfer to other dept', 'request to transfer']),
          transferReasonIdx: findIdx(['reason for transfer', 'transfer reason']),
          reasonIdx: findIdx(['dropout reason', 'reason for dropout']),
          counselorNameIdx: findIdx(['counsellor name', 'counselor name']),
          dateCounselIdx: findIdx(['date of counselling', 'counselling given date', 'counselling date']),
          remarksIdx: findIdx(['action taken / remarks', 'action taken', 'department / counsellors remarks']),
        };
      };

      for (let r = 0; r < rows.length; r++) {
        const row = rows[r] || [];
        const joinedLower = row.map(c => (c || '').toLowerCase().trim()).join(' | ');

        // Detect header row
        if (joinedLower.includes('student name') && (joinedLower.includes('emis_id') || joinedLower.includes('emis id'))) {
          activeIndices = buildIndices(row);
          continue;
        }

        // Detect month marker banner row (e.g. Row 1: "Oct 2026" or "Nov 2026")
        const nonEmptyCells = row.map(c => (c || '').trim()).filter(Boolean);
        if (nonEmptyCells.length > 0 && nonEmptyCells.length <= 2) {
          const detectedToken = normalizeMonthToken(nonEmptyCells[0]);
          if (detectedToken) {
            currentSectionMonth = detectedToken;
            continue;
          }
        }

        if (!activeIndices) continue;
        if (targetMonthToken && currentSectionMonth && currentSectionMonth !== targetMonthToken) {
          continue;
        }

        const rowEmis = activeIndices.emisIdx >= 0 ? (row[activeIndices.emisIdx] || '').trim() : '';
        const rowName = activeIndices.nameIdx >= 0 ? (row[activeIndices.nameIdx] || '').trim().toLowerCase() : '';
        const target = (rowEmis && byEmis.get(rowEmis)) || (rowName && byName.get(rowName));
        if (!target) continue;

        if (isCounsellorTab && !target.counsellingBy) {
          target.counsellingBy = tabName;
        }

        const canonicalSlicer = matchDepartmentToSlicer(tabName) || tabName;
        const setDeptFieldVal = (fieldKey: string, val: string) => {
          if (!target.deptTabValues) target.deptTabValues = {};
          if (!target.deptTabValues[canonicalSlicer]) target.deptTabValues[canonicalSlicer] = {};
          target.deptTabValues[canonicalSlicer][fieldKey] = val;
        };

        const getVal = (idx: number) => (idx >= 0 ? (row[idx] || '').trim() : '');
        const reAdm = getVal(activeIndices.reAdmittedIdx);
        if (reAdm) {
          const normReAdm = /^y/i.test(reAdm) ? 'Yes' : /^n/i.test(reAdm) ? 'No' : '';
          if (normReAdm) {
            setDeptFieldVal('reAdmitted', normReAdm);
            target.reAdmitted = normReAdm;
          }
          if (/^y/i.test(reAdm)) {
            target.status = 'Re - Enrolled in  school';
            target.isReEnrolled = true;
            target.isStatusNotUpdated = false;
          } else if (/^n/i.test(reAdm) && !target.isReEnrolled) {
            target.status = 'Dropped out';
            target.isStatusNotUpdated = false;
          }
        }
        const problemVal = getVal(activeIndices.problemIdx);
        if (problemVal) {
          setDeptFieldVal('problemIdentification', problemVal);
          target.problemIdentification = problemVal;
        }
        const healthVal = getVal(activeIndices.healthIdx);
        if (healthVal) {
          setDeptFieldVal('presentHealthSituation', healthVal);
          target.presentHealthSituation = healthVal;
        }
        const acVal = getVal(activeIndices.acuteChronicIdx);
        if (acVal) {
          const normAc = /acute/i.test(acVal) ? 'Acute' : /chronic/i.test(acVal) ? 'Chronic' : acVal;
          setDeptFieldVal('acuteOrChronic', normAc);
          target.acuteOrChronic = normAc;
        }
        const fitVal = getVal(activeIndices.fitIdx);
        if (fitVal) {
          const normFit = /^y/i.test(fitVal) ? 'Yes' : /^n/i.test(fitVal) ? 'No' : fitVal;
          setDeptFieldVal('fitForSchool', normFit);
          target.fitForSchool = normFit;
        }
        const labourVal = getVal(activeIndices.labourIdx);
        if (labourVal) {
          const normLabour = /^y/i.test(labourVal) ? 'Yes' : /^n/i.test(labourVal) ? 'No' : labourVal;
          setDeptFieldVal('involvedInLabour', normLabour);
          target.involvedInLabour = normLabour;
        }
        const fishingVal = getVal(activeIndices.fishingIdx);
        if (fishingVal) {
          const normFishing = /^y/i.test(fishingVal) ? 'Yes' : /^n/i.test(fishingVal) ? 'No' : fishingVal;
          setDeptFieldVal('involvedInFishing', normFishing);
          target.involvedInFishing = normFishing;
        }
        const whereVal = getVal(activeIndices.whereIdx);
        if (whereVal) {
          setDeptFieldVal('whereEmployed', whereVal);
          target.whereEmployed = whereVal;
        }
        const typeCounselVal = getVal(activeIndices.typeCounselIdx);
        if (typeCounselVal) {
          setDeptFieldVal('typeOfCounselling', typeCounselVal);
          target.typeOfCounselling = typeCounselVal;
        }

        const counselVal =
          activeIndices.counselIdx >= 0 &&
          activeIndices.counselIdx !== activeIndices.counselorNameIdx &&
          activeIndices.counselIdx !== activeIndices.typeCounselIdx &&
          activeIndices.counselIdx !== activeIndices.dateCounselIdx
            ? getVal(activeIndices.counselIdx)
            : '';
        if (counselVal) {
          const isY = /^y/i.test(counselVal);
          const isN = /^n/i.test(counselVal);
          if (isY || isN) {
            const normC = isY ? 'Yes' : 'No';
            setDeptFieldVal('counsellingYN', normC);
            target.counsellingYN = normC;
            target.counsellingRequired = normC;
            target.isCounsellingNeeded = isY;
          }
        }
        const rawTr = getVal(activeIndices.transferIdx);
        if (rawTr) {
          const normTr = /district child protection/i.test(rawTr) ? 'DCPO' : rawTr;
          setDeptFieldVal('transferRequestDept', normTr);
          target.transferRequestDept = normTr;
        }
        const trReasonVal = getVal(activeIndices.transferReasonIdx);
        if (trReasonVal) {
          setDeptFieldVal('transferReason', trReasonVal);
          target.transferReason = trReasonVal;
        }
        const reasonVal = getVal(activeIndices.reasonIdx);
        if (reasonVal) {
          setDeptFieldVal('dropoutReason', reasonVal);
          target.dropoutReason = reasonVal;
        }
        const counselorNameVal = getVal(activeIndices.counselorNameIdx);
        if (counselorNameVal) {
          setDeptFieldVal('counsellorName', counselorNameVal);
          target.counsellorName = counselorNameVal;
        }
        const dateCounselVal = getVal(activeIndices.dateCounselIdx);
        if (dateCounselVal) {
          setDeptFieldVal('counsellingDate', dateCounselVal);
          target.counsellingDate = dateCounselVal;
        }
        const remarksVal = getVal(activeIndices.remarksIdx);
        if (remarksVal) {
          setDeptFieldVal('actionTakenRemarks', remarksVal);
          target.actionTakenRemarks = remarksVal;
          target.deptRemarks = remarksVal;
          target.remarks = remarksVal;
        }
      }
    }
    // Recompute ICTC Counsellors count in lineDepartmentData & allLineDepartmentsAbstract after merging department/counsellor tabs
    const mergedIctcStudents = payload.students.filter(
      s =>
        s.lineDept === 'ICTC Counsellors' ||
        (s.counsellingBy || '').toLowerCase().includes('ictc') ||
        /ictc/i.test(s.transferRequestDept || '')
    );
    if (Array.isArray(payload.lineDepartmentData)) {
      payload.lineDepartmentData = payload.lineDepartmentData.map(item =>
        item.fullName === 'ICTC Counsellors' || item.name === 'ICTC'
          ? { ...item, count: mergedIctcStudents.length }
          : item
      );
      if (payload.charts) {
        payload.charts.lineDepartment = payload.lineDepartmentData;
      }
    }
    if (Array.isArray(payload.allLineDepartmentsAbstract)) {
      payload.allLineDepartmentsAbstract = payload.allLineDepartmentsAbstract.map(abs =>
        abs.name === 'ICTC Counsellors'
          ? {
              ...abs,
              potentialDropout: mergedIctcStudents.length,
              repeaters: mergedIctcStudents.filter(s => s.isRepeater).length,
              reEnrolled: mergedIctcStudents.filter(s => s.isReEnrolled).length,
              counsellingNeeded: mergedIctcStudents.filter(s => s.isCounsellingNeeded).length,
              statusNotUpdated: mergedIctcStudents.filter(s => s.isStatusNotUpdated).length,
              migrated: mergedIctcStudents.filter(s => s.isMigrated).length,
              students: mergedIctcStudents,
            }
          : abs
      );
    }
  } catch (err) {
    console.warn('Could not merge department tabs:', err);
  }

  return payload;
}

