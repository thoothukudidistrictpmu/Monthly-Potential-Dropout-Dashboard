import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { 
  RefreshCw, 
  Building2, 
  Users, 
  GraduationCap, 
  MapPin, 
  RotateCcw, 
  Search, 
  ChevronRight, 
  Layers, 
  HeartPulse, 
  Briefcase, 
  ShieldAlert, 
  UserCheck, 
  Anchor, 
  Landmark, 
  Accessibility, 
  BookOpen, 
  Filter, 
  FileSpreadsheet, 
  FileText, 
  Calendar, 
  HelpCircle, 
  Check, 
  ArrowRight,
  Lock,
  Unlock,
  ShieldCheck,
  LogOut,
  KeyRound,
  Menu,
  X,
  AlertCircle,
  Inbox,
  ArrowRightLeft,
  Download,
  LayoutDashboard,
  School,
  BarChart3
} from 'lucide-react';
import { 
  SPREADSHEET_ID, 
  MONTH_TABS, 
  AVAILABLE_MONTHS,
  processSheetCSV, 
  StudentRecord, 
  DepartmentAbstract,
  DepartmentCredential,
  DEFAULT_DEPARTMENT_CREDENTIALS,
  fetchLiveCredentials,
  fetchLiveMonthTabs
} from './sheetData';
import { Background3D } from './components/Background3D';
import { TamilNaduLogo } from './components/TamilNaduLogo';
import { DepartmentLoginForm } from './components/DepartmentLoginForm';
import { CounsellorSlicerView } from './components/CounsellorSlicerView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { 
  exportStudentsToExcel, 
  exportStudentsToWord, 
  exportStudentsToDocs, 
  exportAbstractToExcel,
  exportDivisionToExcel,
  exportDivisionToWord,
  exportOverviewToExcel,
  exportOverviewToWord
} from './exportUtils';

// Distinct vibrant colors for Block-Wise Potential Dropout bar chart alone
const BLOCK_BAR_COLORS = [
  '#2563eb', // Royal Blue
  '#0d9488', // Teal
  '#ea580c', // Bright Orange
  '#7c3aed', // Rich Purple
  '#e11d48', // Rose Red
  '#059669', // Emerald Green
  '#d97706', // Amber Gold
  '#0284c7', // Sky Blue
  '#4f46e5', // Deep Indigo
  '#b91c1c', // Crimson
  '#0891b2', // Cyan
  '#9333ea', // Violet
  '#16a34a', // Leaf Green
];

// Distinct vibrant colors for Line Department-Wise Dropout Allocation bar chart alone
const DEPT_BAR_COLORS = [
  '#0284c7', // Health (Sky Blue)
  '#ea580c', // Labour (Vibrant Orange)
  '#e11d48', // DCPO (Rose Crimson)
  '#7c3aed', // Social Welfare (Rich Purple)
  '#0d9488', // Fisheries (Ocean Teal)
  '#2563eb', // Revenue (Royal Blue)
  '#059669', // Differently Abled (Emerald Green)
  '#4f46e5', // Police / SJPU (Deep Indigo)
];

// Distinct gradient alert palette for Top 10 Schools with Highest Dropouts bar chart
const SCHOOL_BAR_COLORS = [
  '#be123c', // 1: Crimson Red (Highest Hotspot)
  '#dc2626', // 2: Bright Red
  '#ea580c', // 3: Orange
  '#d97706', // 4: Amber Gold
  '#b45309', // 5: Dark Amber
  '#0284c7', // 6: Sky Blue
  '#2563eb', // 7: Royal Blue
  '#4f46e5', // 8: Deep Indigo
  '#7c3aed', // 9: Purple
  '#059669', // 10: Emerald Green
];

// Slicers: Overview, Division, Line Department Overview, Counselling Overview, 3 Counsellors, and 8 line departments
export const COUNSELLOR_SLICERS = [
  'DCPO Counsellors',
  'ICTC Counsellors',
  'PAD Counsellors',
] as const;

export type CounsellorSlicerType = typeof COUNSELLOR_SLICERS[number];

const SLICERS = [
  'Overview',
  'Division',
  'Line Department Overview',
  'Counselling Overview',
  'DCPO Counsellors',
  'ICTC Counsellors',
  'PAD Counsellors',
  'Health Department',
  'Labour Department',
  'DCPO',
  'Social Welfare',
  'Fisheries Department',
  'Revenue Department',
  'DDRO',
  'DSE'
] as const;

type SlicerType = typeof SLICERS[number];

// Classic styling configuration for departments, counsellors & overview
const DEPT_META: Record<string, { icon: React.ElementType; color: string; badge: string; bg: string }> = {
  'Overview': { icon: Layers, color: '#1e3a5f', badge: 'bg-slate-100 text-slate-800 border border-slate-300', bg: 'from-slate-800 to-slate-900' },
  'Division': { icon: Building2, color: '#0f766e', badge: 'bg-teal-50 text-teal-800 border border-teal-200', bg: 'from-teal-800 to-slate-900' },
  'Line Department Overview': { icon: Layers, color: '#1e3a8a', badge: 'bg-blue-50 text-blue-800 border border-blue-200', bg: 'from-blue-900 to-indigo-950' },
  'Counselling Overview': { icon: HelpCircle, color: '#e11d48', badge: 'bg-rose-50 text-rose-800 border border-rose-300', bg: 'from-rose-800 to-rose-950' },
  'DCPO Counsellors': { icon: ShieldAlert, color: '#4338ca', badge: 'bg-indigo-50 text-indigo-800 border border-indigo-200', bg: 'from-indigo-900 to-slate-900' },
  'ICTC Counsellors': { icon: HeartPulse, color: '#047857', badge: 'bg-emerald-50 text-emerald-800 border border-emerald-200', bg: 'from-emerald-800 to-teal-950' },
  'PAD Counsellors': { icon: UserCheck, color: '#b45309', badge: 'bg-amber-50 text-amber-800 border border-amber-200', bg: 'from-amber-800 to-yellow-950' },
  'Health Department': { icon: HeartPulse, color: '#047857', badge: 'bg-emerald-50 text-emerald-800 border border-emerald-200', bg: 'from-emerald-800 to-teal-950' },
  'Labour Department': { icon: Briefcase, color: '#b45309', badge: 'bg-amber-50 text-amber-800 border border-amber-200', bg: 'from-amber-800 to-yellow-950' },
  'DCPO': { icon: ShieldAlert, color: '#4338ca', badge: 'bg-indigo-50 text-indigo-800 border border-indigo-200', bg: 'from-indigo-900 to-slate-900' },
  'Social Welfare': { icon: UserCheck, color: '#9d174d', badge: 'bg-pink-50 text-pink-800 border border-pink-200', bg: 'from-pink-900 to-rose-950' },
  'Fisheries Department': { icon: Anchor, color: '#0369a1', badge: 'bg-sky-50 text-sky-800 border border-sky-200', bg: 'from-sky-900 to-cyan-950' },
  'Revenue Department': { icon: Landmark, color: '#0f766e', badge: 'bg-teal-50 text-teal-800 border border-teal-200', bg: 'from-teal-900 to-slate-950' },
  'DDRO': { icon: Accessibility, color: '#6d28d9', badge: 'bg-purple-50 text-purple-800 border border-purple-200', bg: 'from-purple-900 to-violet-950' },
  'DSE': { icon: BookOpen, color: '#1d4ed8', badge: 'bg-blue-50 text-blue-800 border border-blue-200', bg: 'from-blue-900 to-slate-900' },
};

// Classic administrative chart palette
const CLASSIC_CHART_COLORS = [
  '#1e3a5f', '#047857', '#b45309', '#4338ca', 
  '#9d174d', '#0369a1', '#0f766e', '#6d28d9', 
  '#1d4ed8', '#475569', '#334155', '#1e293b'
];

// Standard present status dropdown options for department officials
const PRESENT_STATUS_OPTIONS = [
  'Status Not Updated',
  'Re - Enrolled in  school',
  'Re-enrolled',
  'Admitted in ITI',
  'Admitted in Polytechnic',
  'Admitted in Other Course',
  'Dropped out',
  'Migrated to other district',
  'Migrated to other state',
  'Migrated to other block',
  'Medical Treatment',
  'Counselling ongoing',
  'Follow - up ongoing',
  'Counselling in Progress',
  'Willing to Rejoin',
  'Not Willing to Rejoin',
  'Migrated',
  'Transferred',
  'Contacted - Follow Up',
  'Open - Pending Verification'
];

// Standard Counselling By options sourced directly from the tracking sheet (Column T)
export const STANDARD_COUNSELLING_BY_OPTIONS = [
  'ICTC Counsellors',
  'PAD Counsellors',
  'DCPO Counsellors',
];

export default function App() {
  const [selectedSlicer, setSelectedSlicer] = useState<SlicerType>('Overview');
  const [mobileSlicersOpen, setMobileSlicersOpen] = useState<boolean>(false);
  const [selectedMonth, setSelectedMonth] = useState<string>('Oct 2026');
  const [deptSearch, setDeptSearch] = useState<string>('');
  const [divisionFilter, setDivisionFilter] = useState<string>('All');
  const [divisionSearch, setDivisionSearch] = useState<string>('');
  const [revenueTalukFilter, setRevenueTalukFilter] = useState<string>('All');
  const [revenueSearch, setRevenueSearch] = useState<string>('');
  const [counsellingSearch, setCounsellingSearch] = useState<string>('');
  const [counsellingDeptFilter, setCounsellingDeptFilter] = useState<string>('All');
  const [counsellingDivFilter, setCounsellingDivFilter] = useState<string>('All');
  const [counsellingCounsellorFilter, setCounsellingCounsellorFilter] = useState<string>('All');
  const [schoolChartLayout, setSchoolChartLayout] = useState<'horizontal' | 'vertical'>('horizontal');
  
  // Department-edited status, dropout reason, counselling, remarks, transfer requests and counselling by (keyed by student EMIS or sNo)
  const [editedStatuses, setEditedStatuses] = useState<Record<string, string>>({});
  const [editedDropoutReasons, setEditedDropoutReasons] = useState<Record<string, string>>({});
  const [editedCounselling, setEditedCounselling] = useState<Record<string, string>>({});
  const [editedRemarks, setEditedRemarks] = useState<Record<string, string>>({});
  const [editedBrteRemarks, setEditedBrteRemarks] = useState<Record<string, string>>({});
  const [editedDeptRemarks, setEditedDeptRemarks] = useState<Record<string, string>>({});
  const [editedTransferDepts, setEditedTransferDepts] = useState<Record<string, string>>({});
  const [editedCounsellingBy, setEditedCounsellingBy] = useState<Record<string, string>>({});
  const [editedCounsellorName, setEditedCounsellorName] = useState<Record<string, string>>({});
  const [editedCounsellingDate, setEditedCounsellingDate] = useState<Record<string, string>>({});
  const [deptShowTransferMap, setDeptShowTransferMap] = useState<Record<string, boolean>>({});
  const [statusSaveNotice, setStatusSaveNotice] = useState<string | null>(null);
  const [statusSaveIsError, setStatusSaveIsError] = useState<boolean>(false);
  const [sheetSyncUrl] = useState<string>(() => {
    try {
      return localStorage.getItem('thoothukudi_apps_script_url') || (import.meta as any).env?.VITE_APPS_SCRIPT_URL || '';
    } catch {
      return '';
    }
  });
  const syncTimersRef = useRef<Record<string, number>>({});
  const statusNoticeTimerRef = useRef<number | null>(null);
  const pendingSyncMapRef = useRef<Record<string, {
    month: string;
    studentKey: string;
    emisId: string;
    studentName: string;
    sNo: string | number;
    field: string;
    value: string;
    label: string;
  }>>({});

  // Department Credentials (taken live from Google Sheet 'User and Password' tab with fallback)
  const [deptCredentials, setDeptCredentials] = useState<Record<string, DepartmentCredential>>(DEFAULT_DEPARTMENT_CREDENTIALS);

  // Authenticated department sessions (persisted in localStorage)
  const [authenticatedDepts, setAuthenticatedDepts] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('thoothukudi_authenticated_depts');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });


  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch live credentials from Google Sheet "User and Password" tab on mount
  useEffect(() => {
    fetchLiveCredentials().then((creds) => {
      if (creds && Object.keys(creds).length > 0) {
        setDeptCredentials(creds);
      }
    }).catch((err) => {
      console.warn('Error fetching live credentials from sheet:', err);
    });
  }, []);

  const showSaveNotice = (message: string, isError = false, durationMs = 3000) => {
    if (statusNoticeTimerRef.current) {
      window.clearTimeout(statusNoticeTimerRef.current);
      statusNoticeTimerRef.current = null;
    }
    setStatusSaveIsError(isError);
    setStatusSaveNotice(message);
    if (durationMs > 0) {
      statusNoticeTimerRef.current = window.setTimeout(() => {
        setStatusSaveNotice(null);
        setStatusSaveIsError(false);
        statusNoticeTimerRef.current = null;
      }, durationMs);
    }
  };

  // Department Login and Logout Handlers
  const handleDepartmentLoginSuccess = (deptKey: string, userId: string) => {
    const updated = { ...authenticatedDepts, [deptKey]: true };
    setAuthenticatedDepts(updated);
    try {
      localStorage.setItem('thoothukudi_authenticated_depts', JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save auth state to localStorage', e);
    }
    showSaveNotice(`Authenticated as ${userId} for ${deptKey}`, false, 3000);
  };

  const handleDepartmentLogout = async (deptKey: string) => {
    await flushPendingSyncs(false);
    const updated = { ...authenticatedDepts, [deptKey]: false };
    setAuthenticatedDepts(updated);
    try {
      localStorage.setItem('thoothukudi_authenticated_depts', JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save auth state to localStorage', e);
    }
    showSaveNotice(`Logged out of ${deptKey}`, false, 2500);
  };

  // Load saved status, dropout reasons, counselling, remarks, transfers, and counselling by from localStorage on mount/month change
  useEffect(() => {
    try {
      const statusKey = `thoothukudi_status_edits_${selectedMonth}`;
      const savedStatuses = localStorage.getItem(statusKey);
      if (savedStatuses) setEditedStatuses(JSON.parse(savedStatuses));
      else setEditedStatuses({});

      const dropoutKey = `thoothukudi_dropout_reasons_${selectedMonth}`;
      const savedReasons = localStorage.getItem(dropoutKey);
      if (savedReasons) setEditedDropoutReasons(JSON.parse(savedReasons));
      else setEditedDropoutReasons({});

      const counsellingKey = `thoothukudi_counselling_${selectedMonth}`;
      const savedCounselling = localStorage.getItem(counsellingKey);
      if (savedCounselling) setEditedCounselling(JSON.parse(savedCounselling));
      else setEditedCounselling({});

      const remarksKey = `thoothukudi_remarks_${selectedMonth}`;
      const savedRemarks = localStorage.getItem(remarksKey);
      if (savedRemarks) setEditedRemarks(JSON.parse(savedRemarks));
      else setEditedRemarks({});

      const brteKey = `thoothukudi_brte_remarks_${selectedMonth}`;
      const savedBrte = localStorage.getItem(brteKey);
      if (savedBrte) setEditedBrteRemarks(JSON.parse(savedBrte));
      else setEditedBrteRemarks({});

      const deptRemarksKey = `thoothukudi_dept_remarks_${selectedMonth}`;
      const savedDeptRemarks = localStorage.getItem(deptRemarksKey);
      if (savedDeptRemarks) setEditedDeptRemarks(JSON.parse(savedDeptRemarks));
      else setEditedDeptRemarks({});

      const transferKey = `thoothukudi_transfers_${selectedMonth}`;
      const savedTransfers = localStorage.getItem(transferKey);
      if (savedTransfers) setEditedTransferDepts(JSON.parse(savedTransfers));
      else setEditedTransferDepts({});

      const counselByKey = `thoothukudi_counsel_by_${selectedMonth}`;
      const savedCounselBy = localStorage.getItem(counselByKey);
      if (savedCounselBy) setEditedCounsellingBy(JSON.parse(savedCounselBy));
      else setEditedCounsellingBy({});

      const counsellorNameKey = `thoothukudi_counsellor_name_${selectedMonth}`;
      const savedCounsellorName = localStorage.getItem(counsellorNameKey);
      if (savedCounsellorName) setEditedCounsellorName(JSON.parse(savedCounsellorName));
      else setEditedCounsellorName({});

      const counsellingDateKey = `thoothukudi_counselling_date_${selectedMonth}`;
      const savedCounsellingDate = localStorage.getItem(counsellingDateKey);
      if (savedCounsellingDate) setEditedCounsellingDate(JSON.parse(savedCounsellingDate));
      else setEditedCounsellingDate({});
    } catch {
      // Ignore localStorage errors
    }
  }, [selectedMonth]);

  // Prevent background scroll and support ESC key when mobile slicers menu is open
  useEffect(() => {
    if (mobileSlicersOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setMobileSlicersOpen(false);
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [mobileSlicersOpen]);

  const fetchData = async (isManualRefresh = false, monthToFetch = selectedMonth) => {
    setRefreshing(true);
    setError(null);
    try {
      let fetchedData = null;

      // 1. Try server endpoint first
      try {
        const endpoint = isManualRefresh ? '/api/refresh' : '/api/data';
        const url = `${endpoint}?month=${encodeURIComponent(monthToFetch)}&_t=${Date.now()}`;
        const res = await fetch(url, {
          method: isManualRefresh ? 'POST' : 'GET',
          cache: 'no-store',
        });
        if (res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const json = await res.json();
            if (json && json.data) {
              fetchedData = json.data;
            }
          }
        }
      } catch (apiErr) {
        console.warn('API endpoint unavailable, falling back to direct sheet connection:', apiErr);
      }

      // 2. Direct Google Sheets published CSV fallback
      if (!fetchedData) {
        let liveTabs = MONTH_TABS;
        let availableMonths = AVAILABLE_MONTHS;
        try {
          const live = await fetchLiveMonthTabs();
          liveTabs = live.tabs;
          availableMonths = live.availableMonths;
        } catch {
          // fallback to MONTH_TABS
        }

        let normalizedMonth = monthToFetch;
        if (/sep/i.test(monthToFetch)) normalizedMonth = 'Sep 2026';
        else if (/oct/i.test(monthToFetch)) normalizedMonth = 'Oct 2026';
        else if (/nov/i.test(monthToFetch)) normalizedMonth = 'Nov 2026';

        const targetGid = liveTabs[normalizedMonth] || liveTabs[monthToFetch] || MONTH_TABS[normalizedMonth] || MONTH_TABS[monthToFetch] || '419562693';
        const directUrl = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&gid=${targetGid}&_ts=${Date.now()}`;
        const sheetRes = await fetch(directUrl, { cache: 'no-store' });
        if (!sheetRes.ok) {
          throw new Error(`Google Sheet returned HTTP ${sheetRes.status} for sheet "${monthToFetch}".`);
        }
        const csvText = await sheetRes.text();
        fetchedData = processSheetCSV(csvText, normalizedMonth);
        fetchedData.availableMonths = availableMonths;
      }

      if (fetchedData.credentials) {
        setDeptCredentials(fetchedData.credentials);
      }

      setData(fetchedData);
    } catch (err: any) {
      console.error('Fetch error:', err);
      setError(err.message || 'Unable to connect to Google Sheet.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData(false);
  }, []);

  type PendingSyncItem = {
    month: string;
    studentKey: string;
    emisId: string;
    studentName: string;
    sNo: string | number;
    field: string;
    value: string;
    label: string;
  };

  const sendSyncItems = async (items: PendingSyncItem[], useKeepalive = false) => {
    if (items.length === 0) return;

    const activeWebhookUrl = sheetSyncUrl.trim();
    const labelSummary = items.length === 1 ? items[0].label : `${items.length} updates`;

    const requestBody =
      items.length === 1
        ? {
            webhookUrl: activeWebhookUrl || undefined,
            month: items[0].month,
            emisId: items[0].emisId,
            studentName: items[0].studentName,
            sNo: items[0].sNo,
            field: items[0].field,
            value: items[0].value,
          }
        : {
            webhookUrl: activeWebhookUrl || undefined,
            updates: items.map((it) => ({
              month: it.month,
              emisId: it.emisId,
              studentName: it.studentName,
              sNo: it.sNo,
              field: it.field,
              value: it.value,
            })),
          };

    try {
      const res = await fetch('/api/sheet-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
        keepalive: useKeepalive,
      });

      const contentType = res.headers.get('content-type') || '';
      const json = contentType.includes('application/json') ? await res.json() : null;

      if (res.ok && json?.success) {
        if (!useKeepalive) {
          showSaveNotice(`${labelSummary} synced to Google Sheet`, false, 3000);
        }
        return;
      }

      const errMsg =
        json?.error ||
        json?.results?.find((r: any) => !r?.success)?.error ||
        `HTTP ${res.status}`;

      // Fallback to direct Apps Script POST only if user stored a custom webhook URL
      if (activeWebhookUrl) {
        try {
          const directPayload =
            items.length === 1
              ? {
                  month: items[0].month,
                  emisId: items[0].emisId,
                  studentName: items[0].studentName,
                  sNo: items[0].sNo,
                  field: items[0].field,
                  value: items[0].value,
                }
              : {
                  updates: items.map((it) => ({
                    month: it.month,
                    emisId: it.emisId,
                    studentName: it.studentName,
                    sNo: it.sNo,
                    field: it.field,
                    value: it.value,
                  })),
                };
          await fetch(activeWebhookUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(directPayload),
            keepalive: useKeepalive,
          });
          if (!useKeepalive) {
            showSaveNotice(`${labelSummary} sent to Google Sheet`, false, 3000);
          }
          return;
        } catch {
          // fall through to error notice
        }
      }

      if (!useKeepalive) {
        showSaveNotice(`Sheet sync failed (${errMsg}) — saved on this device only`, true, 5000);
      }
    } catch (err: any) {
      if (activeWebhookUrl) {
        try {
          const directPayload =
            items.length === 1
              ? {
                  month: items[0].month,
                  emisId: items[0].emisId,
                  studentName: items[0].studentName,
                  sNo: items[0].sNo,
                  field: items[0].field,
                  value: items[0].value,
                }
              : {
                  updates: items.map((it) => ({
                    month: it.month,
                    emisId: it.emisId,
                    studentName: it.studentName,
                    sNo: it.sNo,
                    field: it.field,
                    value: it.value,
                  })),
                };
          await fetch(activeWebhookUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(directPayload),
            keepalive: useKeepalive,
          });
          if (!useKeepalive) {
            showSaveNotice(`${labelSummary} sent to Google Sheet`, false, 3000);
          }
          return;
        } catch {
          // fall through to error notice
        }
      }
      if (!useKeepalive) {
        showSaveNotice(
          `Sheet sync error (${err?.message || 'network failure'}) — saved on this device only`,
          true,
          5000
        );
      }
    }
  };

  const flushPendingSyncs = async (useKeepalive = false) => {
    const entries = Object.entries(pendingSyncMapRef.current);
    if (entries.length === 0) return;

    const itemsToSend: PendingSyncItem[] = [];
    for (const [timerKey, item] of entries) {
      if (syncTimersRef.current[timerKey]) {
        window.clearTimeout(syncTimersRef.current[timerKey]);
        delete syncTimersRef.current[timerKey];
      }
      delete pendingSyncMapRef.current[timerKey];
      itemsToSend.push(item);
    }

    if (!useKeepalive) {
      const labelSummary = itemsToSend.length === 1 ? itemsToSend[0].label : `${itemsToSend.length} updates`;
      showSaveNotice(`Saving ${labelSummary} to Google Sheet...`, false, 0);
    }

    await sendSyncItems(itemsToSend, useKeepalive);
  };

  useEffect(() => {
    const handlePageHide = () => {
      void flushPendingSyncs(true);
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        void flushPendingSyncs(true);
      }
    };

    window.addEventListener('pagehide', handlePageHide);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [sheetSyncUrl]);

  // Sync a single edited field back to Google Sheet via Apps Script Web App
  const syncFieldToSheet = (
    studentKey: string,
    field: string,
    value: string,
    label: string,
    debounceMs = 0
  ) => {
    const targetStudent = (data?.students || []).find(
      (s: StudentRecord) => (s.emisId || String(s.sNo)) === studentKey
    );
    if (!targetStudent) return;

    const timerKey = `${selectedMonth}:${studentKey}:${field}`;
    if (syncTimersRef.current[timerKey]) {
      window.clearTimeout(syncTimersRef.current[timerKey]);
      delete syncTimersRef.current[timerKey];
    }

    const item: PendingSyncItem = {
      month: selectedMonth,
      studentKey,
      emisId: targetStudent.emisId || '',
      studentName: targetStudent.studentName || '',
      sNo: targetStudent.sNo || '',
      field,
      value,
      label,
    };

    if (debounceMs > 0) {
      pendingSyncMapRef.current[timerKey] = item;
      showSaveNotice(`Pending sync: ${label}...`, false, 0);
      syncTimersRef.current[timerKey] = window.setTimeout(() => {
        delete syncTimersRef.current[timerKey];
        const latestItem = pendingSyncMapRef.current[timerKey];
        delete pendingSyncMapRef.current[timerKey];
        if (latestItem) {
          showSaveNotice(`Saving ${latestItem.label} to Google Sheet...`, false, 0);
          void sendSyncItems([latestItem], false);
        }
      }, debounceMs);
    } else {
      delete pendingSyncMapRef.current[timerKey];
      showSaveNotice(`Saving ${label} to Google Sheet...`, false, 0);
      void sendSyncItems([item], false);
    }
  };

  // Handle editing of Present Status by department officials
  const handleStatusChange = (studentKey: string, newStatus: string) => {
    const updated = { ...editedStatuses, [studentKey]: newStatus };
    setEditedStatuses(updated);
    try {
      const storageKey = `thoothukudi_status_edits_${selectedMonth}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save to localStorage', e);
    }
    syncFieldToSheet(studentKey, 'status', newStatus, 'Present Status', 0);
  };

  // Handle editing of Dropout Reason by department officials
  const handleDropoutReasonChange = (studentKey: string, newReason: string) => {
    const updated = { ...editedDropoutReasons, [studentKey]: newReason };
    setEditedDropoutReasons(updated);
    try {
      const storageKey = `thoothukudi_dropout_reasons_${selectedMonth}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save to localStorage', e);
    }
    syncFieldToSheet(studentKey, 'dropoutReason', newReason, 'Dropout Reason', 600);
  };

  // Handle editing of Counselling Needed (Yes / No) by department officials
  const handleCounsellingChange = (studentKey: string, newCounselling: string) => {
    const updated = { ...editedCounselling, [studentKey]: newCounselling };
    setEditedCounselling(updated);
    try {
      const storageKey = `thoothukudi_counselling_${selectedMonth}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save to localStorage', e);
    }
    syncFieldToSheet(studentKey, 'counsellingRequired', newCounselling, 'Counselling Required', 0);
  };

  // Handle editing of Remarks by department officials
  const handleRemarksChange = (studentKey: string, newRemarks: string) => {
    const updated = { ...editedRemarks, [studentKey]: newRemarks };
    setEditedRemarks(updated);
    try {
      const storageKey = `thoothukudi_remarks_${selectedMonth}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save to localStorage', e);
    }
    syncFieldToSheet(studentKey, 'deptRemarks', newRemarks, 'Department Remarks', 600);
  };

  // Handle request to transfer cases between departments (Column Q)
  const handleTransferDeptChange = (studentKey: string, newDept: string) => {
    const updated = { ...editedTransferDepts, [studentKey]: newDept };
    setEditedTransferDepts(updated);
    try {
      const storageKey = `thoothukudi_transfers_${selectedMonth}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save transfer request to localStorage', e);
    }
    syncFieldToSheet(studentKey, 'transferRequestDept', newDept, 'Transfer Request', 0);
  };

  // Handle updating counsellor assigned (Column S)
  const handleCounsellingByChange = (studentKey: string, newCounsellor: string) => {
    const updated = { ...editedCounsellingBy, [studentKey]: newCounsellor };
    setEditedCounsellingBy(updated);
    try {
      const storageKey = `thoothukudi_counsel_by_${selectedMonth}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save counsellor to localStorage', e);
    }
    syncFieldToSheet(studentKey, 'counsellingBy', newCounsellor, 'Counselling By', 0);
  };

  // Handle updating counsellor name (Column U)
  const handleCounsellorNameChange = (studentKey: string, newName: string) => {
    const updated = { ...editedCounsellorName, [studentKey]: newName };
    setEditedCounsellorName(updated);
    try {
      const storageKey = `thoothukudi_counsellor_name_${selectedMonth}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save counsellor name to localStorage', e);
    }
    syncFieldToSheet(studentKey, 'counsellorName', newName, 'Counsellor Name', 600);
  };

  // Handle updating counselling date (Column V)
  const handleCounsellingDateChange = (studentKey: string, newDate: string) => {
    const updated = { ...editedCounsellingDate, [studentKey]: newDate };
    setEditedCounsellingDate(updated);
    try {
      const storageKey = `thoothukudi_counselling_date_${selectedMonth}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save counselling date to localStorage', e);
    }
    syncFieldToSheet(studentKey, 'counsellingDate', newDate, 'Counselling Date', 600);
  };

  // Handle updating BRTE / HM Remarks (Case Study) [Column X]
  const handleBrteRemarksChange = (studentKey: string, newRemarks: string) => {
    const updated = { ...editedBrteRemarks, [studentKey]: newRemarks };
    setEditedBrteRemarks(updated);
    try {
      const storageKey = `thoothukudi_brte_remarks_${selectedMonth}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save BRTE remarks to localStorage', e);
    }
    syncFieldToSheet(studentKey, 'brteRemarks', newRemarks, 'BRTE / HM Remarks', 600);
  };

  // Handle updating Department / Counsellors Remarks [Column Y]
  const handleDeptRemarksChange = (studentKey: string, newRemarks: string) => {
    const updated = { ...editedDeptRemarks, [studentKey]: newRemarks };
    setEditedDeptRemarks(updated);
    try {
      const storageKey = `thoothukudi_dept_remarks_${selectedMonth}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save Department remarks to localStorage', e);
    }
    syncFieldToSheet(studentKey, 'deptRemarks', newRemarks, 'Department / Counsellors Remarks', 600);
  };

  // Merge loaded students with department official edits (Status, Dropout Reason, Counselling, Remarks, Transfers, Counsellor)
  const getMergedStudents = (studentsList: StudentRecord[] = []): StudentRecord[] => {
    return studentsList.map(st => {
      const key = st.emisId || String(st.sNo);
      const customStatus = editedStatuses[key] !== undefined ? editedStatuses[key] : st.status;
      const customDropoutReason = editedDropoutReasons[key] !== undefined ? editedDropoutReasons[key] : st.dropoutReason;
      const customCounselling = editedCounselling[key] !== undefined 
        ? editedCounselling[key] 
        : (st.counsellingRequired || (st.isCounsellingNeeded ? 'Yes' : 'No'));
      const customRemarks = editedRemarks[key] !== undefined ? editedRemarks[key] : (st.deptRemarks || '');
      const customBrteRemarks = editedBrteRemarks[key] !== undefined ? editedBrteRemarks[key] : (st.brteRemarks || '');
      const customDeptRemarks = editedDeptRemarks[key] !== undefined ? editedDeptRemarks[key] : (st.deptRemarks || '');
      const customTransferDept = editedTransferDepts[key] !== undefined ? editedTransferDepts[key] : (st.transferRequestDept || '');
      const customCounsellingBy = editedCounsellingBy[key] !== undefined ? editedCounsellingBy[key] : (st.counsellingBy || '');
      const customCounsellorName = editedCounsellorName[key] !== undefined ? editedCounsellorName[key] : (st.counsellorName || '');
      const customCounsellingDate = editedCounsellingDate[key] !== undefined ? editedCounsellingDate[key] : (st.counsellingDate || '');

      const lower = (customStatus || '').toLowerCase();
      const clean = lower.replace(/[\s\-_]+/g, '');
      const normalizedStatus = lower.replace(/\./g, '').replace(/[\-_]+/g, ' ').replace(/\s+/g, ' ').trim();
      const isReEnrolled = 
        clean.includes('reenroll') || 
        clean.includes('readmit') || 
        clean.includes('rejoin') ||
        lower.includes('re-enroll') ||
        lower.includes('re - enroll') ||
        lower.includes('re enrolled') ||
        lower.includes('reenrolled') ||
        lower.includes('readmitted') ||
        normalizedStatus.includes('admitted in iti') ||
        normalizedStatus.includes('admitted in polytechnic') ||
        normalizedStatus.includes('admitted in other course') ||
        /\badmitted\s+(?:in|to)\s+(?:iti|polytechnic|other\s+courses?)\b/.test(normalizedStatus);
      const isMigratedToOtherBlock = lower.includes('other block');
      const isMigrated = !isMigratedToOtherBlock && lower.includes('migrat');
      const isStatusNotUpdated = lower === 'status not updated' || lower === 'not updated' || !customStatus.trim();
      const isCounsellingNeeded = (customCounselling || '').toLowerCase().trim() === 'yes';

      return {
        ...st,
        status: customStatus,
        dropoutReason: customDropoutReason,
        transferRequestDept: customTransferDept,
        counsellingRequired: customCounselling,
        isCounsellingNeeded,
        counsellingBy: customCounsellingBy,
        counsellorName: customCounsellorName,
        counsellingDate: customCounsellingDate,
        brteRemarks: customBrteRemarks,
        deptRemarks: customDeptRemarks,
        remarks: customDeptRemarks,
        isReEnrolled,
        isMigrated,
        isStatusNotUpdated,
      };
    });
  };

  const rawStudents: StudentRecord[] = data?.students || [];
  const allStudents = getMergedStudents(rawStudents);

  // Dynamically extract counselling by options from tracker sheet plus standard agencies
  const dynamicCounsellingByOptions = useMemo(() => {
    const options = new Set<string>(STANDARD_COUNSELLING_BY_OPTIONS);
    allStudents.forEach(s => {
      const by = (s.counsellingBy || '').trim();
      if (by && by.toLowerCase() !== 'counselling by' && by.toLowerCase() !== 'counselling_by') {
        options.add(by);
      }
    });
    return Array.from(options);
  }, [allStudents]);

  // Recalculate summary metrics dynamically to reflect department official edits
  const totalRepeaters = allStudents.filter(s => s.isRepeater).length;
  const totalRepeatersReEnrolled = allStudents.filter(s => s.isRepeater && s.isReEnrolled).length;
  const totalReEnrolled = allStudents.filter(s => s.isReEnrolled).length;
  const totalMigrated = allStudents.filter(s => s.isMigrated).length;
  const totalCounsellingNeeded = allStudents.filter(s => s.isCounsellingNeeded).length;
  const totalStatusNotUpdated = allStudents.filter(s => s.isStatusNotUpdated).length;

  const summary = {
    potentialDropout: allStudents.length,
    readmitted: totalReEnrolled,
    reEnrolled: totalReEnrolled,
    migrated: totalMigrated,
    repeaters: totalRepeaters,
    repeatersReEnrolled: totalRepeatersReEnrolled,
    counsellingNeeded: totalCounsellingNeeded,
    statusNotUpdated: totalStatusNotUpdated,
  };

  const charts = {
    blockWise: (data?.charts?.blockWise || data?.blockData || []) as Array<{ name: string; count: number }>,
    lineDepartment: (data?.charts?.lineDepartment || data?.lineDepartmentData || []) as Array<{ name: string; count: number; fullName?: string }>,
    classWise: (data?.charts?.classWise || data?.classData || []) as Array<{ name: string; value: number; count?: number; sortOrder?: number }>,
  };

  // Computed class breakdown with total, boys and girls count for each class
  const computedClassStats = (charts.classWise || []).map((entry: any) => {
    const className = entry.name;
    const stdNum = className.replace('Class ', '').trim();
    const classStudents = allStudents.filter(s => {
      const sStd = (s.std || '').trim();
      return sStd === stdNum || `Class ${sStd}` === className || sStd.toLowerCase() === className.toLowerCase();
    });

    let boys = 0;
    let girls = 0;
    classStudents.forEach(s => {
      const g = (s.gender || '').toLowerCase().trim();
      if (g === 'male' || g === 'boy' || g === 'm' || g.startsWith('m')) {
        boys++;
      } else if (g === 'female' || g === 'girl' || g === 'f' || g.startsWith('f')) {
        girls++;
      }
    });

    const finalBoys = (boys === 0 && girls === 0 && (entry.boys !== undefined || entry.girls !== undefined))
      ? (entry.boys || 0)
      : boys;
    const finalGirls = (boys === 0 && girls === 0 && (entry.boys !== undefined || entry.girls !== undefined))
      ? (entry.girls || 0)
      : girls;

    const total = entry.value ?? (entry.total ?? classStudents.length);

    return {
      name: className,
      value: total,
      total,
      boys: finalBoys,
      girls: finalGirls,
      sortOrder: entry.sortOrder || (parseInt(stdNum, 10) || 99),
    };
  }).sort((a: any, b: any) => a.sortOrder - b.sortOrder);

  // Recompute departments and all line departments abstract with merged statuses
  const deptList = [
    'Health Department',
    'Labour Department',
    'DCPO',
    'Social Welfare',
    'Fisheries Department',
    'Revenue Department',
    'DDRO',
    'DSE'
  ];

  const computedDepartments: DepartmentAbstract[] = deptList.map(deptName => {
    const deptStudents = allStudents.filter(s => s.lineDept === deptName);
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

  // Division calculations (Col B count, Col N repeaters, Col R re-enrolled)
  const computedDivisions = ['Kovilpatti', 'Thoothukudi', 'Tiruchendur'].map(divName => {
    const divStudents = allStudents.filter(s => s.division.toLowerCase() === divName.toLowerCase());
    const repeaters = divStudents.filter(s => s.isRepeater).length;
    const reEnrolled = divStudents.filter(s => s.isReEnrolled).length;
    const counsellingNeeded = divStudents.filter(s => s.isCounsellingNeeded).length;

    // Block breakdown
    const blocksInDiv: Record<string, StudentRecord[]> = {};
    divStudents.forEach(s => {
      const b = s.block || 'Other';
      if (!blocksInDiv[b]) blocksInDiv[b] = [];
      blocksInDiv[b].push(s);
    });

    const blockList = Object.entries(blocksInDiv).map(([bName, bStudents]) => ({
      name: bName,
      count: bStudents.length,
      repeaters: bStudents.filter(s => s.isRepeater).length,
      reEnrolled: bStudents.filter(s => s.isReEnrolled).length,
      counsellingNeeded: bStudents.filter(s => s.isCounsellingNeeded).length,
    })).sort((a, b) => b.count - a.count);

    return {
      name: divName,
      totalStudents: divStudents.length,
      repeaters,
      reEnrolled,
      counsellingNeeded,
      blocks: blockList,
    };
  });

  // Revenue Department Taluk-Wise computation (Col C)
  const revenueStudents = allStudents.filter(s => s.lineDept === 'Revenue Department');
  const revenueTaluksMap: Record<string, StudentRecord[]> = {};
  revenueStudents.forEach(s => {
    const t = s.taluk || 'Unassigned Taluk';
    if (!revenueTaluksMap[t]) revenueTaluksMap[t] = [];
    revenueTaluksMap[t].push(s);
  });

  const revenueTalukSummaries = Object.entries(revenueTaluksMap).map(([tName, tStudents]) => ({
    name: tName,
    potentialDropout: tStudents.length,
    repeaters: tStudents.filter(s => s.isRepeater).length,
    reEnrolled: tStudents.filter(s => s.isReEnrolled).length,
    counsellingNeeded: tStudents.filter(s => s.isCounsellingNeeded).length,
    statusNotUpdated: tStudents.filter(s => s.isStatusNotUpdated).length,
    migrated: tStudents.filter(s => s.isMigrated).length,
    students: tStudents,
  })).sort((a, b) => b.potentialDropout - a.potentialDropout);

  // Top 10 Schools with Highest Potential Dropouts (for Overview bar chart)
  const schoolStatsMap: Record<string, {
    name: string;
    fullName: string;
    count: number;
    value: number;
    block: string;
    taluk: string;
    division: string;
    repeaters: number;
    reEnrolled: number;
    counsellingNeeded: number;
    migrated: number;
    isSchool: boolean;
  }> = {};

  allStudents.forEach(s => {
    const rawSchool = (s.school || '').trim();
    if (!rawSchool) return;
    if (!schoolStatsMap[rawSchool]) {
      schoolStatsMap[rawSchool] = {
        name: rawSchool,
        fullName: rawSchool,
        count: 0,
        value: 0,
        block: s.block || '',
        taluk: s.taluk || '',
        division: s.division || '',
        repeaters: 0,
        reEnrolled: 0,
        counsellingNeeded: 0,
        migrated: 0,
        isSchool: true,
      };
    }
    schoolStatsMap[rawSchool].count++;
    schoolStatsMap[rawSchool].value++;
    if (s.isRepeater) schoolStatsMap[rawSchool].repeaters++;
    if (s.isReEnrolled) schoolStatsMap[rawSchool].reEnrolled++;
    if (s.isCounsellingNeeded) schoolStatsMap[rawSchool].counsellingNeeded++;
    if (s.isMigrated) schoolStatsMap[rawSchool].migrated++;
  });

  const top10Schools = Object.values(schoolStatsMap)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Custom Chart Tooltip (displays Total, Boys count, and Girls count for class bars; School info for school bars)
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const p = payload[0];
      const dataObj = p.payload || {};
      const itemName = dataObj.name || label || p.name || '';

      // Dedicated rich tooltip for Top 10 School bars
      if (dataObj.isSchool) {
        const totalCount = p.value ?? dataObj.count ?? 0;
        return (
          <div className="bg-slate-900 text-white px-4 py-3 rounded-2xl border-2 border-slate-700 shadow-2xl text-xs space-y-2 min-w-[240px] max-w-xs z-50">
            <div className="border-b border-slate-700/80 pb-1.5">
              <div className="text-[10px] uppercase font-bold text-rose-400 tracking-wider flex items-center justify-between">
                <span>School Hotspot</span>
                <span>Rank #{top10Schools.findIndex(s => s.name === (dataObj.name || itemName)) + 1}</span>
              </div>
              <div className="font-black text-slate-100 text-sm tracking-tight leading-snug mt-0.5">
                {dataObj.fullName || itemName}
              </div>
              {(dataObj.block || dataObj.taluk) && (
                <div className="text-[11px] text-slate-400 mt-1">
                  {[dataObj.block && `Block: ${dataObj.block}`, dataObj.taluk && `Taluk: ${dataObj.taluk}`].filter(Boolean).join(' • ')}
                </div>
              )}
            </div>

            <div className="flex items-baseline justify-between pt-0.5">
              <span className="text-slate-300 font-semibold text-xs">Potential Dropouts:</span>
              <span className="font-black text-rose-400 text-base font-mono">{totalCount}</span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 pt-1.5 border-t border-slate-700/80 text-center text-[10px]">
              <div className="bg-emerald-950/70 border border-emerald-500/40 rounded-xl p-1.5">
                <div className="text-emerald-300 font-bold">Re-Enrolled</div>
                <div className="font-black text-emerald-100 text-sm font-mono">{dataObj.reEnrolled ?? 0}</div>
              </div>
              <div className="bg-purple-950/70 border border-purple-500/40 rounded-xl p-1.5">
                <div className="text-purple-300 font-bold">Repeaters</div>
                <div className="font-black text-purple-100 text-sm font-mono">{dataObj.repeaters ?? 0}</div>
              </div>
              <div className="bg-rose-950/70 border border-rose-500/40 rounded-lg p-1.5">
                <div className="text-rose-300 font-bold">Counselling</div>
                <div className="font-black text-rose-100 text-sm font-mono">{dataObj.counsellingNeeded ?? 0}</div>
              </div>
            </div>
          </div>
        );
      }

      const matchedClass = computedClassStats.find(c => 
        c.name.toLowerCase() === itemName.toLowerCase() || 
        c.name.replace('Class ', '').trim() === itemName.replace('Class ', '').trim()
      );

      const isClassChart = !!matchedClass;
      const totalCount = p.value ?? dataObj.total ?? dataObj.count ?? (matchedClass ? matchedClass.total : 0);
      const boysCount = matchedClass ? matchedClass.boys : (dataObj.boys ?? 0);
      const girlsCount = matchedClass ? matchedClass.girls : (dataObj.girls ?? 0);

      return (
        <div className="bg-slate-900 text-white px-4 py-3 rounded-2xl border-2 border-slate-700 shadow-2xl text-xs space-y-2 min-w-[200px] z-50">
          <div className="flex items-center justify-between border-b border-slate-700/80 pb-1.5 gap-2">
            <span className="font-black text-slate-100 text-sm tracking-tight">{itemName}</span>
            {isClassChart && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                Std {itemName.replace('Class ', '')}
              </span>
            )}
          </div>

          <div className="flex items-baseline justify-between pt-0.5">
            <span className="text-slate-300 font-semibold text-xs">Potential Dropouts:</span>
            <span className="font-black text-emerald-400 text-base font-mono">{totalCount}</span>
          </div>

          {isClassChart && (
            <div className="pt-2 border-t border-slate-700/80 space-y-1.5">
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="bg-blue-950/70 border border-blue-500/40 rounded-xl py-1.5 px-2">
                  <div className="text-[10px] font-black uppercase text-blue-300 tracking-wider">Boys Count</div>
                  <div className="text-base font-black text-blue-100 font-mono mt-0.5">{boysCount}</div>
                </div>
                <div className="bg-pink-950/70 border border-pink-500/40 rounded-xl py-1.5 px-2">
                  <div className="text-[10px] font-black uppercase text-pink-300 tracking-wider">Girls Count</div>
                  <div className="text-base font-black text-pink-100 font-mono mt-0.5">{girlsCount}</div>
                </div>
              </div>
              {totalCount > 0 && (
                <div className="text-[10px] text-slate-400 font-semibold text-center flex items-center justify-center gap-2 pt-0.5">
                  <span>{((boysCount / totalCount) * 100).toFixed(0)}% Boys</span>
                  <span>•</span>
                  <span>{((girlsCount / totalCount) * 100).toFixed(0)}% Girls</span>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl border-2 border-slate-300 shadow-xl max-w-sm w-full text-center space-y-4">
          <div className="flex items-center justify-center mx-auto">
            <TamilNaduLogo className="w-16 h-16 shadow-lg" size={64} />
          </div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Connecting to Live Dashboard
          </h2>
          <p className="text-xs text-slate-600">
            Fetching verified dropout records from Thoothukudi District sheet...
          </p>
          <div className="flex justify-center pt-2">
            <RefreshCw className="w-5 h-5 text-slate-700 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <div className="bg-rose-50 p-8 rounded-2xl border-2 border-rose-300 shadow-xl max-w-md w-full text-center space-y-3">
          <div className="flex justify-center">
            <TamilNaduLogo className="w-14 h-14" size={56} />
          </div>
          <h2 className="text-lg font-bold text-rose-950">
            Connection Error
          </h2>
          <p className="text-xs text-rose-800">{error}</p>
          <div className="pt-2 flex justify-center">
            <button
              onClick={() => fetchData(true)}
              className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800 shadow-md"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-slate-100/90 text-slate-800 flex flex-col">
      {/* Subtle 3D Perspective Background */}
      <Background3D theme="semi-light" intensity="subtle" interactive={true} />

      {/* Status save notice toast */}
      {statusSaveNotice && (
        <div
          className={`fixed bottom-5 right-5 z-50 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 border ${
            statusSaveIsError
              ? 'bg-rose-900 border-rose-500'
              : 'bg-slate-900 border-slate-700'
          }`}
        >
          {statusSaveIsError ? (
            <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" />
          ) : (
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{statusSaveNotice}</span>
        </div>
      )}

      {/* Mobile Slicers Drawer / Modal (Top-level z-[100] so it overlays the header and shows all slicers from top) */}
      {mobileSlicersOpen && (
        <div className="fixed inset-0 z-[100] flex md:hidden" role="dialog" aria-modal="true">
          {/* Dark Backdrop */}
          <div 
            onClick={() => setMobileSlicersOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            aria-label="Close menu"
          />

          {/* Drawer Sheet — fixed from top 0 with 100dvh height, starts at top of screen */}
          <div className="relative w-[85vw] max-w-sm bg-slate-100 h-[100dvh] max-h-screen shadow-2xl flex flex-col z-[101] border-r-2 border-slate-300 overflow-hidden">
            {/* Header */}
            <div className="bg-[#1e3a5f] text-white p-4 flex items-center justify-between border-b-2 border-slate-900 shadow-sm shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center border border-white/20 shrink-0">
                  <Menu className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-white leading-tight">
                    All Slicers ({SLICERS.length})
                  </h3>
                  <p className="text-[11px] text-slate-200 font-bold">{selectedMonth} • Thoothukudi</p>
                </div>
              </div>
              <button
                onClick={() => setMobileSlicersOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Close"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Slicers List — Starts immediately at top with Overview (#1) and Division (#2) */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2 pb-24 overscroll-contain">
              {SLICERS.map((slicer) => {
                const isSelected = selectedSlicer === slicer;
                const meta = DEPT_META[slicer] || DEPT_META['Overview'];
                const IconComponent = meta.icon;
                const isProtectedSlicer = slicer !== 'Overview' && 
                                   slicer !== 'Division' && 
                                   slicer !== 'Line Department Overview' && 
                                   slicer !== 'Counselling Overview';
                const isAuthed = !!authenticatedDepts[slicer];

                return (
                  <button
                    key={`mobile-slicer-${slicer}`}
                    onClick={() => {
                      setSelectedSlicer(slicer);
                      setMobileSlicersOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-full text-left p-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? 'bg-[#1e3a5f] text-white shadow-md border-2 border-[#162c48]'
                        : 'bg-white hover:bg-slate-200 text-slate-800 hover:text-slate-950 border-2 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-1">
                      <div
                        className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <span className="tracking-tight font-black leading-snug whitespace-normal break-words text-xs sm:text-sm">
                        {slicer === 'Overview' ? `Overview (${selectedMonth})` : slicer}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-1">
                      {isProtectedSlicer && (
                        isAuthed ? (
                          <span
                            title="Session Authenticated"
                            className={`text-[9px] font-black px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0 ${
                              isSelected
                                ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/30'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}
                          >
                            <Unlock className="w-2.5 h-2.5" />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span
                            title="Password Protected"
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0 ${
                              isSelected
                                ? 'bg-white/10 text-slate-300 border border-white/20'
                                : 'bg-slate-100 text-slate-500 border border-slate-200'
                            }`}
                          >
                            <Lock className="w-2.5 h-2.5" />
                          </span>
                        )
                      )}
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                          isSelected ? 'text-white translate-x-0.5' : 'text-slate-400 opacity-60'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Executive Classic Header with Unified #1e3a5f Background */}
      <header className="bg-[#1e3a5f] text-white border-b-2 border-slate-900 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          
          {/* Dashboard Title with Official Tamil Nadu Logo & Top-Left Three-Line Menu Box */}
          <div className="flex items-center gap-3">
            {/* The Three Line Box in top left corner (mobile only) */}
            <button
              onClick={() => setMobileSlicersOpen(true)}
              className="md:hidden w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 text-white flex items-center justify-center border-2 border-white/30 shadow-xs active:scale-95 cursor-pointer shrink-0"
              title="Menu"
              aria-label="Navigation Menu"
            >
              <Menu className="w-5 h-5 text-white" />
            </button>

            <TamilNaduLogo className="w-11 h-11 sm:w-14 sm:h-14 shadow-md bg-white rounded-full p-1 border-2 border-white/40 shrink-0" size={56} />
            <div>
              <h1 className="text-base sm:text-2xl font-black text-white tracking-tight leading-tight">
                Thoothukudi District - Potential Dropout Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 font-bold mt-0.5">
                District Administration, Thoothukudi
              </p>
            </div>
          </div>

          {/* Right Header Controls: Month Filter (BIG SIZE as requested) + Refresh */}
          <div className="flex flex-wrap items-center gap-3">
            {/* BIG SIZE Month Filter */}
            <div className="flex items-center gap-2 bg-white/10 hover:bg-white/15 px-4 py-2 rounded-xl border-2 border-white/30 shadow-xs transition-colors">
              <Calendar className="w-5 h-5 text-white shrink-0" />
              <label htmlFor="month-select" className="text-xs font-black text-slate-200 uppercase tracking-wider">
                Month:
              </label>
              <select
                id="month-select"
                value={selectedMonth}
                onChange={async (e) => {
                  const newMonth = e.target.value;
                  await flushPendingSyncs(false);
                  setSelectedMonth(newMonth);
                  await fetchData(false, newMonth);
                }}
                className="text-base sm:text-lg font-black text-white bg-transparent focus:outline-none cursor-pointer pr-1"
                title="Select month sheet tab"
              >
                {(data?.availableMonths || ['Sep 2026', 'Oct 2026', 'Nov 2026']).map((m: string) => (
                  <option key={m} value={m} className="font-bold text-slate-900 bg-white">
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Install App Button */}
            <PWAInstallButton />

            {/* Refresh Button */}
            <button
              onClick={async () => {
                await flushPendingSyncs(false);
                await fetchData(true);
              }}
              disabled={refreshing}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold shadow-md transition-all active:translate-y-0.5 cursor-pointer ${
                refreshing
                  ? 'bg-white/10 text-slate-300 cursor-not-allowed border border-white/20'
                  : 'bg-white/20 hover:bg-white/30 text-white border border-white/30'
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-white' : 'text-white'}`} />
              <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Layout: Left Navigation Sidebar + Dynamic Workspace */}
      <div className="max-w-7xl w-full mx-auto flex-1 flex flex-col md:flex-row p-4 sm:p-6 gap-6 relative z-10">

        {/* Left Sidebar on desktop — hidden on mobile */}
        <aside className="hidden md:block w-full md:w-64 shrink-0">
          <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl p-3.5 shadow-sm sticky top-20">
            {/* Top of sidebar: Month Name in Big Font (Replacing 'department slicers') */}
            <div className="px-3.5 py-2.5 mb-3 bg-[#1e3a5f] text-white rounded-xl shadow-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-white shrink-0" />
                <span className="text-base sm:text-lg font-black text-white tracking-tight">
                  {selectedMonth}
                </span>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/20 text-white border border-white/30">
                Active
              </span>
            </div>

            <nav className="grid grid-cols-1 gap-1.5">
              {SLICERS.map((slicer) => {
                const isSelected = selectedSlicer === slicer;
                const meta = DEPT_META[slicer] || DEPT_META['Overview'];
                const IconComponent = meta.icon;
                const isProtectedSlicer = slicer !== 'Overview' && 
                                   slicer !== 'Division' && 
                                   slicer !== 'Line Department Overview' && 
                                   slicer !== 'Counselling Overview';
                const isAuthed = !!authenticatedDepts[slicer];

                return (
                  <button
                    key={slicer}
                    onClick={() => setSelectedSlicer(slicer)}
                    className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-bold flex items-center justify-between transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? 'bg-[#1e3a5f] text-white shadow-md border-2 border-[#162c48]'
                        : 'bg-white hover:bg-slate-200/80 text-slate-800 hover:text-slate-950 border-2 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <span className="tracking-tight truncate">
                        {slicer === 'Overview' ? `Overview (${selectedMonth})` : slicer}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-1">
                      {isProtectedSlicer && (
                        isAuthed ? (
                          <span
                            title="Session Authenticated"
                            className={`text-[10px] font-black px-1.5 py-0.5 rounded flex items-center gap-1 ${
                              isSelected
                                ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/30'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}
                          >
                            <Unlock className="w-2.5 h-2.5" />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span
                            title="Password Protected"
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 ${
                              isSelected
                                ? 'bg-white/10 text-slate-300 border border-white/20'
                                : 'bg-slate-100 text-slate-500 border border-slate-200'
                            }`}
                          >
                            <Lock className="w-2.5 h-2.5" />
                          </span>
                        )
                      )}
                      <ChevronRight
                        className={`w-4 h-4 transition-transform duration-150 ${
                          isSelected ? 'text-white translate-x-0.5' : 'text-slate-400 opacity-60'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 space-y-6">
          
          {rawStudents.length === 0 && !loading && (
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-sm text-amber-950">
              <AlertCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-base font-black">
                  No Student Records in Google Sheet for {selectedMonth}
                </h4>
                <p className="text-sm font-medium text-amber-900 mt-1">
                  The Google Sheet tab for <strong>"{selectedMonth}"</strong> currently has no student entries. Once student rows are entered in the "{selectedMonth}" sheet tab, click <strong>Refresh</strong> to sync.
                </p>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* 1. OVERVIEW VIEW (FORMERLY COMMON DASHBOARD) */}
          {/* ======================================================== */}
          {selectedSlicer === 'Overview' && (
            <div className="space-y-6">
              
              {/* Overview Header & Comprehensive Download Options (Excel & Word) */}
              <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="bg-[#1e3a5f] text-white p-4 sm:p-5 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
                      <LayoutDashboard className="w-5 h-5 text-slate-200" />
                      <span>District Overview & Analytics — {selectedMonth}</span>
                    </h2>
                  </div>

                  {/* Comprehensive Export Options */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => exportOverviewToExcel(allStudents, computedDepartments, selectedMonth)}
                      className="inline-flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                      title="Download multi-sheet Excel file with all dropout lists and breakdown counts"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      <span>Excel (.xlsx)</span>
                    </button>

                    <button
                      onClick={() => exportOverviewToWord(allStudents, computedDepartments, selectedMonth)}
                      className="inline-flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                      title="Download comprehensive Word document with all dropout lists, counts, and sections"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Word (.doc)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Top Row — 6 Colourful & Professional Summary Cards with Line Department & Last Box Purple Repeaters */}
              {(() => {
                const lineDeptDropoutsCount = allStudents.filter(s => s.lineDept && s.lineDept !== 'Unassigned' && s.lineDept !== '-').length;

                return (
                  <div className="space-y-3 sm:space-y-4">
                    {/* First Line — 4 Core Overview Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                      
                      {/* Box 1: Potential Dropout */}
                      <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                        <div className="bg-[#1e3a5f] text-white px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between">
                          <span className="text-xs sm:text-sm font-black tracking-wider uppercase text-white">
                            Potential Dropout
                          </span>
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/15 text-white flex items-center justify-center shrink-0">
                            <Users className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="p-3.5 sm:p-5 flex flex-col justify-between flex-1">
                          <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight mt-1">
                            {summary.potentialDropout}
                          </div>
                          <div className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-700 font-bold pt-2 sm:pt-2.5 border-t border-slate-300 flex justify-between items-center">
                            <span>Identified</span>
                            <span className="font-black text-slate-900">100%</span>
                          </div>
                        </div>
                      </div>

                      {/* Box 2: Line Department (Total dropouts in Line Department) */}
                      <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                        <div className="bg-[#1e3a5f] text-white px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between">
                          <span className="text-xs sm:text-sm font-black tracking-wider uppercase text-white">
                            Line Department
                          </span>
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/15 text-white flex items-center justify-center shrink-0">
                            <Briefcase className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="p-3.5 sm:p-5 flex flex-col justify-between flex-1">
                          <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight mt-1">
                            {lineDeptDropoutsCount}
                          </div>
                          <div className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-700 font-bold pt-2 sm:pt-2.5 border-t border-slate-300 flex justify-between items-center">
                            <span>Allocated Cases</span>
                            <span className="font-black text-slate-900">
                              {summary.potentialDropout > 0 ? ((lineDeptDropoutsCount / summary.potentialDropout) * 100).toFixed(0) : 0}%
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Box 3: Re - Enrolled */}
                      <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                        <div className="bg-[#1e3a5f] text-white px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between">
                          <span className="text-xs sm:text-sm font-black tracking-wider uppercase text-white">
                            Re - Enrolled
                          </span>
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/15 text-white flex items-center justify-center shrink-0">
                            <GraduationCap className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="p-3.5 sm:p-5 flex flex-col justify-between flex-1">
                          <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight mt-1">
                            {summary.reEnrolled}
                          </div>
                          <div className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-700 font-bold pt-2 sm:pt-2.5 border-t border-slate-300 flex justify-between items-center">
                            <span>Rejoined</span>
                            <span className="font-black text-slate-900">
                              {summary.potentialDropout > 0 ? ((summary.reEnrolled / summary.potentialDropout) * 100).toFixed(0) : 0}%
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Box 4: Migrated */}
                      <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                        <div className="bg-[#1e3a5f] text-white px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between">
                          <span className="text-xs sm:text-sm font-black tracking-wider uppercase text-white">
                            Migrated
                          </span>
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/15 text-white flex items-center justify-center shrink-0">
                            <MapPin className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="p-3.5 sm:p-5 flex flex-col justify-between flex-1">
                          <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight mt-1">
                            {summary.migrated}
                          </div>
                          <div className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-700 font-bold pt-2 sm:pt-2.5 border-t border-slate-300 flex justify-between items-center">
                            <span>Relocated</span>
                            <span className="font-black text-slate-900">
                              {summary.potentialDropout > 0 ? ((summary.migrated / summary.potentialDropout) * 100).toFixed(0) : 0}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Second Line — Last Two Focus Boxes (Counselling Needed & Repeaters) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      {/* Box 5: Counselling Needed */}
                      <div className="bg-rose-50/70 border-2 border-rose-300 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                        <div className="bg-rose-900 text-white px-4 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between">
                          <span className="text-xs sm:text-sm md:text-base font-black tracking-wider uppercase text-white">
                            Counselling Needed
                          </span>
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/20 text-white flex items-center justify-center shrink-0">
                            <HelpCircle className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="p-4 sm:p-5 flex flex-col justify-between flex-1">
                          <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-rose-950 font-mono tracking-tight mt-1">
                            {summary.counsellingNeeded}
                          </div>
                          <div className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-rose-900 font-bold pt-2 sm:pt-2.5 border-t border-rose-200 flex justify-between items-center">
                            <span>Requires Counselling Intervention</span>
                            <span className="font-black text-rose-950">
                              {summary.potentialDropout > 0 ? ((summary.counsellingNeeded / summary.potentialDropout) * 100).toFixed(0) : 0}%
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Box 6: Repeaters */}
                      <div className="bg-purple-50/70 border-2 border-purple-300 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                        <div className="bg-purple-900 text-white px-4 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between">
                          <span className="text-xs sm:text-sm md:text-base font-black tracking-wider uppercase text-white">
                            Repeaters
                          </span>
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/20 text-white flex items-center justify-center shrink-0">
                            <RotateCcw className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="p-4 sm:p-5 flex flex-col justify-between flex-1">
                          <div className="flex items-baseline justify-between gap-2 flex-wrap mt-1">
                            <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-purple-950 font-mono tracking-tight">
                              {summary.repeaters}
                            </div>
                            <span className="text-xs font-bold text-emerald-900 bg-emerald-100/90 border border-emerald-300 px-2.5 py-1 rounded-lg">
                              Re-Enrolled in Repeaters: <span className="font-black font-mono text-emerald-950">{summary.repeatersReEnrolled}</span>
                            </span>
                          </div>
                          <div className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-purple-900 font-bold pt-2 sm:pt-2.5 border-t border-purple-200 flex justify-between items-center">
                            <span>Repeaters Caseload</span>
                            <span className="font-black text-purple-950">
                              {summary.potentialDropout > 0 ? ((summary.repeaters / summary.potentialDropout) * 100).toFixed(0) : 0}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Middle Section — Two Bar Charts with colorful headings and uniform light grey boxes */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Bar Chart 1: Block-Wise Potential Dropout */}
                <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden">
                  <div className="bg-[#1e3a5f] text-white px-5 py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-5 h-5 text-slate-200" />
                      <h3 className="text-base sm:text-lg font-black text-white tracking-tight">
                        Block-Wise Potential Dropout
                      </h3>
                    </div>
                    <span className="text-xs sm:text-sm font-bold px-3 py-1 rounded-full bg-white/20 text-white border border-white/30">
                      13 Educational Blocks
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="h-64 sm:h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={charts.blockWise}
                          margin={{ top: 20, right: 10, left: -20, bottom: 45 }}
                        >
                          <XAxis
                            dataKey="name"
                            stroke="#64748b"
                            tick={{ fill: '#1e293b', fontSize: 11, fontWeight: 700 }}
                            interval={0}
                            angle={-30}
                            textAnchor="end"
                            height={50}
                            tickLine={false}
                          />
                          <YAxis
                            stroke="#64748b"
                            tick={{ fill: '#475569', fontSize: 10 }}
                            tickLine={false}
                            allowDecimals={false}
                          />
                          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#cbd5e1' }} />
                          <Bar
                            dataKey="count"
                            radius={[4, 4, 0, 0]}
                            label={{ position: 'top', fill: '#0f172a', fontSize: 11, fontWeight: 700 }}
                          >
                            {charts.blockWise.map((_, index) => (
                              <Cell key={`block-cell-${index}`} fill={BLOCK_BAR_COLORS[index % BLOCK_BAR_COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Bar Chart 2: Line Department Allocation */}
                <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden">
                  <div className="bg-[#1e3a5f] text-white px-5 py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Layers className="w-5 h-5 text-slate-200" />
                      <h3 className="text-base sm:text-lg font-black text-white tracking-tight">
                        Line Department-Wise Dropout Allocation
                      </h3>
                    </div>
                    <span className="text-xs sm:text-sm font-bold px-3 py-1 rounded-full bg-white/20 text-white border border-white/30">
                      8 Line Departments
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="h-64 sm:h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={charts.lineDepartment}
                          margin={{ top: 20, right: 10, left: -20, bottom: 45 }}
                        >
                          <XAxis
                            dataKey="name"
                            stroke="#64748b"
                            tick={{ fill: '#1e293b', fontSize: 11, fontWeight: 700 }}
                            interval={0}
                            angle={-30}
                            textAnchor="end"
                            height={50}
                            tickLine={false}
                          />
                          <YAxis
                            stroke="#64748b"
                            tick={{ fill: '#475569', fontSize: 10 }}
                            tickLine={false}
                            allowDecimals={false}
                          />
                          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#cbd5e1' }} />
                          <Bar
                            dataKey="count"
                            radius={[4, 4, 0, 0]}
                            label={{ position: 'top', fill: '#0f172a', fontSize: 11, fontWeight: 700 }}
                          >
                            {charts.lineDepartment.map((_, index) => (
                              <Cell key={`dept-cell-${index}`} fill={DEPT_BAR_COLORS[index % DEPT_BAR_COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

              </div>

              {/* Bottom Section — Class-Wise Potential Dropout */}
              <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden">
                <div className="bg-[#1e3a5f] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <GraduationCap className="w-5 h-5 text-slate-200" />
                    <h3 className="text-base sm:text-lg font-black text-white tracking-tight">
                      Class-Wise Potential Dropout
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold px-3 py-1 rounded-full bg-white/20 text-white border border-white/30">
                      Class 1 through Class 12
                    </span>
                    <span className="text-xs sm:text-sm font-black px-3 py-1 rounded-full bg-white/20 text-white border border-white/30">
                      Total: {computedClassStats.reduce((acc, c) => acc + c.total, 0)}
                    </span>
                  </div>
                </div>
                
                <div className="p-5">
                  <div className="h-64 sm:h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={computedClassStats}
                        margin={{ top: 20, right: 10, left: -20, bottom: 25 }}
                      >
                        <XAxis
                          dataKey="name"
                          stroke="#64748b"
                          tick={{ fill: '#1e293b', fontSize: 11, fontWeight: 700 }}
                          interval={0}
                          angle={-20}
                          textAnchor="end"
                          height={40}
                          tickLine={false}
                        />
                        <YAxis
                          stroke="#64748b"
                          tick={{ fill: '#475569', fontSize: 10 }}
                          tickLine={false}
                          allowDecimals={false}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(30, 58, 95, 0.12)' }} />
                        <Bar
                          dataKey="value"
                          radius={[4, 4, 0, 0]}
                          label={{ position: 'top', fill: '#1e3a5f', fontSize: 11, fontWeight: 700 }}
                        >
                          {computedClassStats.map((_entry: any, index: number) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={CLASSIC_CHART_COLORS[index % CLASSIC_CHART_COLORS.length]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Subtitle / Legend note explaining Boys & Girls are inside the hover box */}
                  <div className="mt-4 pt-3 border-t-2 border-slate-300 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="flex items-center gap-1.5 font-bold text-slate-800">
                        <span className="w-3 h-3 rounded-sm bg-blue-600 inline-block shadow-2xs"></span>
                        Boys Count
                      </span>
                      <span className="flex items-center gap-1.5 font-bold text-slate-800">
                        <span className="w-3 h-3 rounded-sm bg-pink-500 inline-block shadow-2xs"></span>
                        Girls Count
                      </span>
                    </div>

                    <span className="font-bold text-slate-800 bg-slate-200/80 px-3 py-1 rounded-lg border border-slate-300 shadow-2xs">
                      {computedClassStats.length} Classes Tracked
                    </span>
                  </div>
                </div>
              </div>

              {/* Fourth Section (In the Last) — Top 10 Schools with Highest Potential Dropouts */}
              <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden">
                <div className="bg-[#1e3a5f] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <School className="w-5 h-5 text-slate-200" />
                    <h3 className="text-base sm:text-lg font-black text-white tracking-tight">
                      Top 10 Schools with Highest Dropouts
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold px-3 py-1 rounded-full bg-white/20 text-white border border-white/30">
                      Top 10 Priority Hotspots
                    </span>
                    <span className="text-xs sm:text-sm font-black px-3 py-1 rounded-full bg-rose-600 text-white border border-rose-400 shadow-2xs">
                      Total: {top10Schools.reduce((acc, s) => acc + s.count, 0)} Dropouts
                      {summary.potentialDropout > 0 && ` (${((top10Schools.reduce((acc, s) => acc + s.count, 0) / summary.potentialDropout) * 100).toFixed(0)}% of District)`}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  {top10Schools.length === 0 ? (
                    <div className="py-12 text-center text-slate-500 font-bold">
                      No school records available for {selectedMonth}.
                    </div>
                  ) : (
                    <>
                      {/* Bar Chart Container */}
                      <div className={schoolChartLayout === 'horizontal' ? 'h-80 sm:h-96' : 'h-72 sm:h-80'}>
                        <ResponsiveContainer width="100%" height="100%">
                          {schoolChartLayout === 'horizontal' ? (
                            <BarChart
                              layout="vertical"
                              data={top10Schools}
                              margin={{ top: 15, right: 35, left: 15, bottom: 10 }}
                            >
                              <XAxis
                                type="number"
                                stroke="#64748b"
                                tick={{ fill: '#475569', fontSize: 10 }}
                                allowDecimals={false}
                                tickLine={false}
                              />
                              <YAxis
                                type="category"
                                dataKey="name"
                                width={190}
                                stroke="#64748b"
                                tick={{ fill: '#1e293b', fontSize: 11, fontWeight: 700 }}
                                tickLine={false}
                                tickFormatter={(val) => (val && val.length > 25 ? `${val.substring(0, 23)}...` : val)}
                              />
                              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(30, 58, 95, 0.08)' }} />
                              <Bar
                                dataKey="count"
                                radius={[0, 6, 6, 0]}
                                label={{ position: 'right', fill: '#0f172a', fontSize: 11, fontWeight: 800 }}
                              >
                                {top10Schools.map((_, index) => (
                                  <Cell
                                    key={`top-school-cell-${index}`}
                                    fill={SCHOOL_BAR_COLORS[index % SCHOOL_BAR_COLORS.length]}
                                  />
                                ))}
                              </Bar>
                            </BarChart>
                          ) : (
                            <BarChart
                              data={top10Schools}
                              margin={{ top: 20, right: 10, left: -20, bottom: 50 }}
                            >
                              <XAxis
                                dataKey="name"
                                stroke="#64748b"
                                tick={{ fill: '#1e293b', fontSize: 10, fontWeight: 700 }}
                                interval={0}
                                angle={-30}
                                textAnchor="end"
                                height={55}
                                tickLine={false}
                                tickFormatter={(val) => (val && val.length > 20 ? `${val.substring(0, 18)}...` : val)}
                              />
                              <YAxis
                                stroke="#64748b"
                                tick={{ fill: '#475569', fontSize: 10 }}
                                tickLine={false}
                                allowDecimals={false}
                              />
                              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(30, 58, 95, 0.08)' }} />
                              <Bar
                                dataKey="count"
                                radius={[4, 4, 0, 0]}
                                label={{ position: 'top', fill: '#0f172a', fontSize: 11, fontWeight: 700 }}
                              >
                                {top10Schools.map((_, index) => (
                                  <Cell
                                    key={`top-school-cell-v-${index}`}
                                    fill={SCHOOL_BAR_COLORS[index % SCHOOL_BAR_COLORS.length]}
                                  />
                                ))}
                              </Bar>
                            </BarChart>
                          )}
                        </ResponsiveContainer>
                      </div>

                      {/* Subtitle / Legend note & View Orientation Toggle */}
                      <div className="pt-3 border-t-2 border-slate-300 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="flex items-center gap-1.5 font-bold text-slate-800">
                            <span className="w-3 h-3 rounded-sm bg-rose-600 inline-block shadow-2xs"></span>
                            Priority Institutions for Intensive Dropout Tracking & Re-Enrollment Interventions
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSchoolChartLayout(schoolChartLayout === 'horizontal' ? 'vertical' : 'horizontal')}
                            className="text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 px-3 py-1 rounded-lg border border-slate-300 shadow-2xs cursor-pointer flex items-center gap-1.5 transition-colors"
                            title="Toggle chart orientation between horizontal bars and vertical columns"
                          >
                            <BarChart3 className="w-3.5 h-3.5 text-slate-600" />
                            <span>View as {schoolChartLayout === 'horizontal' ? 'Vertical Columns' : 'Horizontal Bars'}</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* ======================================================== */}
          {/* 2. DIVISION SLICER VIEW (CLEAN DIVISION NAMES ALONE) */}
          {/* ======================================================== */}
          {selectedSlicer === 'Division' && (
            <div className="bg-slate-100 border-2 border-slate-300 rounded-3xl p-6 shadow-sm space-y-6">
              
              {/* Division Section Header with Dropdown in Division page alone */}
              <div className="bg-[#1e3a5f] text-white p-5 sm:p-6 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
                    <Layers className="w-6 h-6 text-slate-200" />
                    <span>Division Overview</span>
                  </h2>
                </div>

                {/* Division Dropdown & Download Options */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-slate-300 shadow-xs">
                    <Filter className="w-4 h-4 text-slate-800 shrink-0" />
                    <label htmlFor="division-page-filter" className="text-xs font-black text-slate-800 uppercase tracking-wider">
                      Division:
                    </label>
                    <select
                      id="division-page-filter"
                      value={divisionFilter}
                      onChange={(e) => setDivisionFilter(e.target.value)}
                      className="text-sm sm:text-base font-black text-slate-900 bg-transparent focus:outline-none cursor-pointer pr-1"
                      title="Filter Division in Division Page"
                    >
                      <option value="All" className="font-bold text-slate-900 bg-white">All Divisions</option>
                      <option value="Kovilpatti" className="font-bold text-slate-900 bg-white">Kovilpatti Division</option>
                      <option value="Thoothukudi" className="font-bold text-slate-900 bg-white">Thoothukudi Division</option>
                      <option value="Tiruchendur" className="font-bold text-slate-900 bg-white">Tiruchendur Division</option>
                    </select>
                  </div>

                  {/* Export Options for Selected Division / All Divisions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (divisionFilter === 'All') {
                          exportStudentsToExcel(allStudents, `All_Divisions_Students_${selectedMonth}`);
                        } else {
                          const targetDiv = computedDivisions.find(d => d.name.toLowerCase() === divisionFilter.toLowerCase());
                          const divStudents = allStudents.filter(s => s.division.toLowerCase() === divisionFilter.toLowerCase());
                          if (targetDiv) {
                            exportDivisionToExcel(targetDiv, divStudents, `${targetDiv.name}_Division_${selectedMonth}`);
                          } else {
                            exportStudentsToExcel(divStudents, `${divisionFilter}_Division_${selectedMonth}`);
                          }
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                      title="Download Excel format"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      <span>Excel (.xlsx)</span>
                    </button>

                    <button
                      onClick={() => {
                        if (divisionFilter === 'All') {
                          exportStudentsToWord(allStudents, `All Divisions Students — ${selectedMonth}`);
                        } else {
                          const targetDiv = computedDivisions.find(d => d.name.toLowerCase() === divisionFilter.toLowerCase());
                          const divStudents = allStudents.filter(s => s.division.toLowerCase() === divisionFilter.toLowerCase());
                          if (targetDiv) {
                            exportDivisionToWord(targetDiv, divStudents, `${targetDiv.name} Division — Blocks & Student Caseload (${selectedMonth})`);
                          } else {
                            exportStudentsToWord(divStudents, `${divisionFilter} Division Students — ${selectedMonth}`);
                          }
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                      title="Download Word format"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Word (.doc)</span>
                    </button>
                  </div>

                  <span className="text-xs sm:text-sm font-black px-4 py-2 rounded-xl bg-white/20 text-white border border-white/30 shadow-2xs">
                    {divisionFilter === 'All' ? '3 Divisions' : `${divisionFilter} Division`}
                  </span>
                </div>
              </div>

              {/* Single Column Grid: Divisions shown one by one below with abundant horizontal space */}
              <div className="flex flex-col gap-8">
                {computedDivisions
                  .filter(div => divisionFilter === 'All' || div.name.toLowerCase() === divisionFilter.toLowerCase())
                  .map((div) => {
                    const divStudents = allStudents.filter(s => s.division.toLowerCase() === div.name.toLowerCase());
                    return (
                      <div
                        key={div.name}
                        className="bg-slate-100 border-2 border-slate-300 rounded-3xl shadow-sm overflow-hidden text-slate-800 space-y-6"
                      >
                        {/* Division Header Row */}
                        <div className="bg-[#1e3a5f] text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3.5">
                            <div className="w-12 h-12 rounded-2xl bg-white/15 text-white flex items-center justify-center font-bold shadow-md shrink-0">
                              <Building2 className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                                {div.name} Division
                              </h3>
                            </div>
                          </div>

                          {/* Individual Division Download Buttons */}
                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              onClick={() => exportDivisionToExcel(div, divStudents, `${div.name}_Division_${selectedMonth}`)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                              title={`Download ${div.name} Division in Excel`}
                            >
                              <FileSpreadsheet className="w-3.5 h-3.5" />
                              <span>Excel (.xlsx)</span>
                            </button>

                            <button
                              onClick={() => exportDivisionToWord(div, divStudents, `${div.name} Division — Blocks & Student Caseload (${selectedMonth})`)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                              title={`Download ${div.name} Division in Word`}
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Word (.doc)</span>
                            </button>

                            <span className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-white/15 border border-white/25 shadow-2xs">
                              {div.blocks.length} Blocks
                            </span>
                          </div>
                        </div>

                        <div className="p-6 space-y-6">
                          {/* 4 Uniform Colourful & Professional Summary Boxes */}
                          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="bg-slate-200/80 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                              <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                                Potential Dropouts
                              </div>
                              <div className="p-4">
                                <span className="text-3xl sm:text-4xl font-black text-slate-900 block tracking-tight font-mono">
                                  {div.totalStudents}
                                </span>
                                <span className="text-xs sm:text-sm text-slate-700 font-bold mt-1.5 block">
                                  Total Identified
                                </span>
                              </div>
                            </div>

                            <div className="bg-slate-200/80 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                              <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                                Repeaters
                              </div>
                              <div className="p-4">
                                <span className="text-3xl sm:text-4xl font-black text-slate-900 block tracking-tight font-mono">
                                  {div.repeaters}
                                </span>
                                <span className="text-[11px] font-bold text-emerald-800 mt-1 block">
                                  Re-Enrolled: {divStudents.filter(s => s.isRepeater && s.isReEnrolled).length}
                                </span>
                                <span className="text-xs sm:text-sm text-slate-700 font-bold mt-1 block">
                                  {div.totalStudents > 0 ? ((div.repeaters / div.totalStudents) * 100).toFixed(0) : 0}% of Division
                                </span>
                              </div>
                            </div>

                            <div className="bg-slate-200/80 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                              <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                                Re-Enrolled
                              </div>
                              <div className="p-4">
                                <span className="text-3xl sm:text-4xl font-black text-slate-900 block tracking-tight font-mono">
                                  {div.reEnrolled}
                                </span>
                                <span className="text-xs sm:text-sm text-slate-700 font-bold mt-1.5 block">
                                  {div.totalStudents > 0 ? ((div.reEnrolled / div.totalStudents) * 100).toFixed(0) : 0}% Re-admitted
                                </span>
                              </div>
                            </div>

                            <div className="bg-slate-200/80 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                              <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                                Counselling Needed
                              </div>
                              <div className="p-4">
                                <span className="text-3xl sm:text-4xl font-black text-slate-900 block tracking-tight font-mono">
                                  {div.counsellingNeeded}
                                </span>
                                <span className="text-xs sm:text-sm text-slate-700 font-bold mt-1.5 block">
                                  {div.totalStudents > 0 ? ((div.counsellingNeeded / div.totalStudents) * 100).toFixed(0) : 0}% Need Support
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Full Width Block Breakdown Table (No cramming, no truncation, plenty of space) */}
                          <div className="space-y-3 pt-2">
                            <div>
                              <h4 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                                Educational Block-Wise Breakdown — {div.name} Division
                              </h4>
                            </div>

                            <div className="overflow-x-auto rounded-2xl border-2 border-slate-300 bg-white shadow-2xs">
                              <table className="w-full text-left text-sm min-w-[720px]">
                                <thead className="bg-[#1e3a5f] text-white font-black border-b-2 border-slate-400">
                                  <tr>
                                    <th className="py-3.5 px-4 sm:px-6 whitespace-nowrap">Educational Block</th>
                                    <th className="py-3.5 px-4 text-center whitespace-nowrap">Potential Dropouts</th>
                                    <th className="py-3.5 px-4 text-center whitespace-nowrap">Repeaters</th>
                                    <th className="py-3.5 px-4 text-center whitespace-nowrap">Re-Enrolled</th>
                                    <th className="py-3.5 px-4 text-center whitespace-nowrap">Counselling Needed</th>
                                    <th className="py-3.5 px-4 text-center whitespace-nowrap">Division Share</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 font-medium text-slate-800">
                                  {div.blocks.map((b) => {
                                    const pct = div.totalStudents > 0 ? ((b.count / div.totalStudents) * 100).toFixed(1) : '0';
                                    return (
                                      <tr key={b.name} className="hover:bg-slate-100/80 transition-colors">
                                        <td className="py-3.5 px-4 sm:px-6 font-black text-slate-900 text-base whitespace-nowrap">
                                          {b.name}
                                        </td>
                                        <td className="py-3.5 px-4 text-center font-black text-slate-900 text-base whitespace-nowrap">
                                          {b.count}
                                        </td>
                                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                          <span className="px-3 py-1 rounded-md bg-purple-100 text-purple-950 font-black text-xs border border-purple-300">
                                            {b.repeaters}
                                          </span>
                                        </td>
                                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                          <span className="px-3 py-1 rounded-md bg-emerald-100 text-emerald-950 font-black text-xs border border-emerald-300">
                                            {b.reEnrolled}
                                          </span>
                                        </td>
                                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                          <span className="px-3 py-1 rounded-md bg-rose-100 text-rose-950 font-black text-xs border border-rose-300">
                                            {b.counsellingNeeded}
                                          </span>
                                        </td>
                                        <td className="py-3.5 px-4 text-center font-bold text-slate-700 whitespace-nowrap">
                                          {pct}%
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                                <tfoot className="bg-slate-200 font-black text-slate-900 border-t-2 border-slate-300">
                                  <tr>
                                    <td className="py-3 px-4 sm:px-6 text-sm whitespace-nowrap">
                                      Total ({div.name} Division)
                                    </td>
                                    <td className="py-3 px-4 text-center font-black text-base whitespace-nowrap">
                                      {div.totalStudents}
                                    </td>
                                    <td className="py-3 px-4 text-center font-black text-base text-purple-950 whitespace-nowrap">
                                      {div.repeaters}
                                    </td>
                                    <td className="py-3 px-4 text-center font-black text-base text-emerald-950 whitespace-nowrap">
                                      {div.reEnrolled}
                                    </td>
                                    <td className="py-3 px-4 text-center font-black text-base text-rose-950 whitespace-nowrap">
                                      {div.counsellingNeeded}
                                    </td>
                                    <td className="py-3 px-4 text-center font-black text-slate-900 whitespace-nowrap">
                                      100%
                                    </td>
                                  </tr>
                                </tfoot>
                              </table>
                            </div>
                          </div>
                        </div>

                      </div>
                    );
                  })}
              </div>

            </div>
          )}

          {/* ======================================================== */}
          {/* 3. LINE DEPARTMENT OVERVIEW (FORMERLY ALL LINE DEPARTMENT) */}
          {/* ======================================================== */}
          {selectedSlicer === 'Line Department Overview' && (
            <div className="space-y-6">
              
              {/* Header and Download Controls */}
              <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="bg-[#1e3a5f] text-white p-5 sm:p-6 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                      <Layers className="w-6 h-6 text-slate-200" />
                      <span>Line Department Overview</span>
                    </h2>
                  </div>

                  {/* Export Options for Line Department Overview Abstract (Excel and Word only) */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => exportAbstractToExcel(computedDepartments, `Line_Department_Overview_${selectedMonth}`)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                      title="Download Excel format"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      <span>Excel (.xlsx)</span>
                    </button>

                    <button
                      onClick={() => exportStudentsToWord(allStudents, `Thoothukudi_All_Departments_Students_${selectedMonth}`)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                      title="Download Word format"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Word (.doc)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 6 Colourful & Professional Summary Cards across all line departments */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                  <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                    Total Dropouts
                  </div>
                  <div className="p-3.5">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 block font-mono">
                      {computedDepartments.reduce((acc, d) => acc + d.potentialDropout, 0)}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                  <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                    Repeaters
                  </div>
                  <div className="p-3.5">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 block font-mono">
                      {computedDepartments.reduce((acc, d) => acc + d.repeaters, 0)}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-800 mt-1 block">
                      Re-Enrolled: {allStudents.filter(s => s.lineDept && s.lineDept !== 'Unassigned' && s.lineDept !== '-' && s.isRepeater && s.isReEnrolled).length}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                  <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                    Re-Enrolled
                  </div>
                  <div className="p-3.5">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 block font-mono">
                      {computedDepartments.reduce((acc, d) => acc + d.reEnrolled, 0)}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                  <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                    Counselling Needed
                  </div>
                  <div className="p-3.5">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 block font-mono">
                      {computedDepartments.reduce((acc, d) => acc + d.counsellingNeeded, 0)}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                  <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                    Status Not Updated
                  </div>
                  <div className="p-3.5">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 block font-mono">
                      {computedDepartments.reduce((acc, d) => acc + d.statusNotUpdated, 0)}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                  <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                    Migrated
                  </div>
                  <div className="p-3.5">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 block font-mono">
                      {computedDepartments.reduce((acc, d) => acc + d.migrated, 0)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Comprehensive Abstract Table */}
              <div className="overflow-x-auto rounded-xl border-2 border-slate-300 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#1e3a5f] text-white font-black border-b-2 border-slate-400">
                    <tr>
                      <th className="py-3 px-4">Line Department</th>
                      <th className="py-3 px-4 text-center">Total Potential Dropout</th>
                      <th className="py-3 px-4 text-center">Repeaters</th>
                      <th className="py-3 px-4 text-center">Re-Enrolled</th>
                      <th className="py-3 px-4 text-center">Counselling Needed</th>
                      <th className="py-3 px-4 text-center">Status Not Updated</th>
                      <th className="py-3 px-4 text-center">Migrated</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium text-slate-800">
                    {computedDepartments
                      .map((dept) => {
                            const meta = DEPT_META[dept.name] || DEPT_META['Overview'];
                            const IconComponent = meta.icon;

                            return (
                              <tr key={dept.id} className="hover:bg-slate-100 transition-colors">
                                <td className="py-3.5 px-4 font-black text-slate-900">
                                  <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-800 shadow-2xs">
                                      <IconComponent className="w-4 h-4" />
                                    </div>
                                    <span className="text-sm font-bold">{dept.name}</span>
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 text-center font-black text-slate-900 text-base">
                                  {dept.potentialDropout}
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <span className="px-2.5 py-1 rounded-md bg-purple-100 text-purple-950 font-bold text-xs border border-purple-300">
                                    {dept.repeaters}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-950 font-bold text-xs border border-emerald-300">
                                    {dept.reEnrolled}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <span className="px-2.5 py-1 rounded-md bg-rose-100 text-rose-950 font-bold text-xs border border-rose-300">
                                    {dept.counsellingNeeded}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-900 font-bold text-xs border border-slate-300">
                                    {dept.statusNotUpdated}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <span className="px-2.5 py-1 rounded-md bg-amber-100 text-amber-950 font-bold text-xs border border-amber-300">
                                    {dept.migrated}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-right">
                                  <button
                                    onClick={() => setSelectedSlicer(dept.name as SlicerType)}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 hover:text-black px-3.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 transition-colors bg-white shadow-2xs cursor-pointer"
                                  >
                                    <span>Open</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                      <tfoot className="bg-slate-200 font-black text-slate-900 border-t-2 border-slate-300">
                        <tr>
                          <td className="py-3 px-4 text-sm">Total Across All Departments</td>
                          <td className="py-3 px-4 text-center font-black text-base">
                            {computedDepartments.reduce((acc, d) => acc + d.potentialDropout, 0)}
                          </td>
                          <td className="py-3 px-4 text-center font-black text-base text-purple-950">
                            {computedDepartments.reduce((acc, d) => acc + d.repeaters, 0)}
                          </td>
                          <td className="py-3 px-4 text-center font-black text-base text-emerald-950">
                            {computedDepartments.reduce((acc, d) => acc + d.reEnrolled, 0)}
                          </td>
                          <td className="py-3 px-4 text-center font-black text-base text-rose-950">
                            {computedDepartments.reduce((acc, d) => acc + d.counsellingNeeded, 0)}
                          </td>
                          <td className="py-3 px-4 text-center font-black text-base text-slate-900">
                            {computedDepartments.reduce((acc, d) => acc + d.statusNotUpdated, 0)}
                          </td>
                          <td className="py-3 px-4 text-center font-black text-base text-amber-950">
                            {computedDepartments.reduce((acc, d) => acc + d.migrated, 0)}
                          </td>
                          <td className="py-3 px-4 text-right"></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

            </div>
          )}

          {/* ======================================================== */}
          {/* 4. COUNSELLING OVERVIEW SLICER VIEW (ALL DEPARTMENT YES CASES) */}
          {/* ======================================================== */}
          {selectedSlicer === 'Counselling Overview' && (() => {
            const allCounsellingStudents = allStudents.filter(
              s => s.isCounsellingNeeded || (s.counsellingRequired || '').toLowerCase().trim() === 'yes'
            );

            // Extract distinct counsellors entered in Column T of Google Sheet
            const rawCounsellorsInSheet = Array.from(
              new Set(
                allCounsellingStudents
                  .map(s => (s.counsellingBy || '').trim())
                  .filter(Boolean)
              )
            ).filter(val => val.toLowerCase() !== 'counselling by');

            const distinctCounsellors: string[] = Array.from(
              new Set([
                ...rawCounsellorsInSheet,
                ...STANDARD_COUNSELLING_BY_OPTIONS,
              ])
            );

            const filteredCounselling = allCounsellingStudents.filter(st => {
              const matchDept = counsellingDeptFilter === 'All' || st.lineDept === counsellingDeptFilter;
              const matchDiv = counsellingDivFilter === 'All' || st.division.toLowerCase() === counsellingDivFilter.toLowerCase();
              const matchCounsellor = counsellingCounsellorFilter === 'All'
                ? true
                : counsellingCounsellorFilter === 'Unassigned'
                ? !(st.counsellingBy || '').trim()
                : ((st.counsellingBy || '').trim().toLowerCase() === counsellingCounsellorFilter.toLowerCase() ||
                   (st.counsellingBy || '').trim().toLowerCase().includes(counsellingCounsellorFilter.toLowerCase()) ||
                   counsellingCounsellorFilter.toLowerCase().includes((st.counsellingBy || '').trim().toLowerCase()));
              const matchSearch = !counsellingSearch ||
                st.studentName.toLowerCase().includes(counsellingSearch.toLowerCase()) ||
                st.school.toLowerCase().includes(counsellingSearch.toLowerCase()) ||
                st.block.toLowerCase().includes(counsellingSearch.toLowerCase()) ||
                st.lineDept.toLowerCase().includes(counsellingSearch.toLowerCase()) ||
                (st.counsellingBy && st.counsellingBy.toLowerCase().includes(counsellingSearch.toLowerCase())) ||
                (st.emisId && st.emisId.includes(counsellingSearch));
              return matchDept && matchDiv && matchCounsellor && matchSearch;
            });

            const totalCounselling = allCounsellingStudents.length;
            const boysCounselling = allCounsellingStudents.filter(s => {
              const g = (s.gender || '').toLowerCase().trim();
              return g === 'male' || g === 'boy' || g === 'm' || g.startsWith('m');
            }).length;
            const girlsCounselling = allCounsellingStudents.filter(s => {
              const g = (s.gender || '').toLowerCase().trim();
              return g === 'female' || g === 'girl' || g === 'f' || g.startsWith('f');
            }).length;
            const reEnrolledCounselling = allCounsellingStudents.filter(s => s.isReEnrolled).length;
            const repeatersCounselling = allCounsellingStudents.filter(s => s.isRepeater).length;
            const repeatersReEnrolledCounselling = allCounsellingStudents.filter(s => s.isRepeater && s.isReEnrolled).length;

            return (
              <div className="space-y-6">
                {/* Header and Download Controls */}
                <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="bg-[#1e3a5f] text-white p-5 sm:p-6 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
                        <HelpCircle className="w-6 h-6 text-slate-200" />
                        <span>Counselling Overview &amp; Caseload Tracking</span>
                      </h2>
                    </div>

                    {/* Export Options */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        onClick={() => exportStudentsToExcel(filteredCounselling, `Counselling_Cases_All_Departments_${selectedMonth}`)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                        title="Download Excel format"
                      >
                        <FileSpreadsheet className="w-4 h-4" />
                        <span>Excel (.xlsx)</span>
                      </button>

                      <button
                        onClick={() => exportStudentsToWord(filteredCounselling, `Counselling_Cases_All_Departments_${selectedMonth}`)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                        title="Download Word format"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Word (.doc)</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* 3 Dedicated Boxes for Counsellors (Sourced from Column S: Counselling By in Google Sheet) */}
                <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden space-y-4">
                  <div className="bg-[#1e3a5f] text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                        <UserCheck className="w-5 h-5 text-slate-200" />
                        <span>Counsellor-Wise Caseload (Column S: Counselling By)</span>
                      </h3>
                    </div>

                    {counsellingCounsellorFilter !== 'All' && (
                      <button
                        onClick={() => setCounsellingCounsellorFilter('All')}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 shadow-2xs cursor-pointer"
                      >
                        Reset Counsellor Filter
                      </button>
                    )}
                  </div>

                  <div className="p-5 sm:p-6 pt-0">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {distinctCounsellors.slice(0, 3).map((cName, idx) => {
                        const isSelected = counsellingCounsellorFilter === cName;
                        const counselledStudents = allCounsellingStudents.filter(s => {
                          const val = (s.counsellingBy || '').trim();
                          if (!val) return false;
                          return val.toLowerCase() === cName.toLowerCase() ||
                                 val.toLowerCase().includes(cName.toLowerCase()) ||
                                 cName.toLowerCase().includes(val.toLowerCase());
                        });
                        const cReEnrolled = counselledStudents.filter(s => s.isReEnrolled).length;
                        const cRepeaters = counselledStudents.filter(s => s.isRepeater).length;

                        return (
                          <div
                            key={cName}
                            onClick={() => setCounsellingCounsellorFilter(isSelected ? 'All' : cName)}
                            className={`border-2 rounded-2xl overflow-hidden shadow-2xs transition-all cursor-pointer flex flex-col justify-between ${
                              isSelected
                                ? 'bg-blue-50/70 border-blue-600 ring-2 ring-blue-400 shadow-md'
                                : 'bg-white hover:bg-slate-50 border-slate-300'
                            }`}
                          >
                            <div className={`px-4 py-2.5 flex items-center justify-between text-white ${
                              isSelected ? 'bg-blue-800' : 'bg-[#1e3a5f]'
                            }`}>
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="w-6 h-6 rounded-md bg-white/20 text-white flex items-center justify-center font-mono font-bold text-xs shrink-0">
                                  {idx + 1}
                                </span>
                                <span className="text-xs sm:text-sm font-black uppercase tracking-wider truncate" title={cName}>
                                  {cName}
                                </span>
                              </div>
                              <UserCheck className="w-4 h-4 text-slate-200 shrink-0" />
                            </div>

                            <div className="p-4 flex flex-col justify-between flex-1">
                              <div>
                                <div className="flex items-baseline justify-between">
                                  <span className="text-3xl sm:text-4xl font-black text-slate-900 font-mono tracking-tight">
                                    {counselledStudents.length}
                                  </span>
                                  <span className="text-xs font-black px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 border border-slate-300">
                                    {totalCounselling > 0 ? ((counselledStudents.length / totalCounselling) * 100).toFixed(0) : 0}% of Cases
                                  </span>
                                </div>
                                <span className="text-xs text-slate-600 font-bold block mt-1">
                                  Students Counselled
                                </span>
                              </div>

                              <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-between text-xs font-bold text-slate-700">
                                <span>Re-enrolled: <strong className="text-emerald-700">{cReEnrolled}</strong></span>
                                <span>Repeaters: <strong className="text-purple-700">{cRepeaters}</strong></span>
                                <span className={`text-[11px] underline font-black ${isSelected ? 'text-blue-700' : 'text-slate-500'}`}>
                                  {isSelected ? 'Active Filter' : 'Filter Cases'}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Unassigned / Pending Assignment Status */}
                    <div className="mt-4 pt-3 border-t border-slate-300 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
                        <span className="font-bold text-slate-700">
                          Pending Counsellor Allocation (Column S empty): <strong className="text-amber-800 font-mono font-black">{allCounsellingStudents.filter(s => !(s.counsellingBy || '').trim()).length}</strong> students
                        </span>
                      </div>
                      <button
                        onClick={() => setCounsellingCounsellorFilter(counsellingCounsellorFilter === 'Unassigned' ? 'All' : 'Unassigned')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black border transition-colors cursor-pointer ${
                          counsellingCounsellorFilter === 'Unassigned'
                            ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                            : 'bg-white hover:bg-amber-50 text-amber-900 border-amber-300 shadow-2xs'
                        }`}
                      >
                        {counsellingCounsellorFilter === 'Unassigned' ? 'Showing Unassigned' : 'Filter Unassigned Students'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* 5 Uniform Colourful & Professional Summary Cards (Two Column Grid on Mobile) */}
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                  <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                    <div className="bg-[#1e3a5f] text-white px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-black text-white uppercase tracking-wider truncate">
                        Total Counselling
                      </span>
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/15 text-white flex items-center justify-center shrink-0">
                        <HelpCircle className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="p-3.5 sm:p-5 flex flex-col justify-between flex-1">
                      <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight mt-1">
                        {totalCounselling}
                      </div>
                      <div className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-700 font-bold pt-2 sm:pt-2.5 border-t border-slate-300 flex justify-between items-center">
                        <span>Counselling</span>
                        <span className="font-black text-slate-900">100%</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                    <div className="bg-[#1e3a5f] text-white px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-black text-white uppercase tracking-wider truncate">
                        Boys Count
                      </span>
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/15 text-white flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="p-3.5 sm:p-5 flex flex-col justify-between flex-1">
                      <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight mt-1">
                        {boysCounselling}
                      </div>
                      <div className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-700 font-bold pt-2 sm:pt-2.5 border-t border-slate-300 flex justify-between items-center">
                        <span>Male</span>
                        <span className="font-black text-slate-900">
                          {totalCounselling > 0 ? ((boysCounselling / totalCounselling) * 100).toFixed(0) : 0}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                    <div className="bg-[#1e3a5f] text-white px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-black text-white uppercase tracking-wider truncate">
                        Girls Count
                      </span>
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/15 text-white flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="p-3.5 sm:p-5 flex flex-col justify-between flex-1">
                      <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight mt-1">
                        {girlsCounselling}
                      </div>
                      <div className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-700 font-bold pt-2 sm:pt-2.5 border-t border-slate-300 flex justify-between items-center">
                        <span>Female</span>
                        <span className="font-black text-slate-900">
                          {totalCounselling > 0 ? ((girlsCounselling / totalCounselling) * 100).toFixed(0) : 0}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                    <div className="bg-[#1e3a5f] text-white px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-black text-white uppercase tracking-wider truncate">
                        Re-Enrolled
                      </span>
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/15 text-white flex items-center justify-center shrink-0">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="p-3.5 sm:p-5 flex flex-col justify-between flex-1">
                      <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight mt-1">
                        {reEnrolledCounselling}
                      </div>
                      <div className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-700 font-bold pt-2 sm:pt-2.5 border-t border-slate-300 flex justify-between items-center">
                        <span>Rejoined</span>
                        <span className="font-black text-slate-900">
                          {totalCounselling > 0 ? ((reEnrolledCounselling / totalCounselling) * 100).toFixed(0) : 0}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-2 sm:col-span-1 lg:col-span-1 bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                    <div className="bg-[#1e3a5f] text-white px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-black text-white uppercase tracking-wider truncate">
                        Repeaters
                      </span>
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/15 text-white flex items-center justify-center shrink-0">
                        <RotateCcw className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="p-3.5 sm:p-5 flex flex-col justify-between flex-1">
                      <div className="flex items-baseline justify-between gap-2 flex-wrap mt-1">
                        <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight">
                          {repeatersCounselling}
                        </div>
                        <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          Re-Enrolled: <strong className="font-mono">{repeatersReEnrolledCounselling}</strong>
                        </span>
                      </div>
                      <div className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-700 font-bold pt-2 sm:pt-2.5 border-t border-slate-300 flex justify-between items-center">
                        <span>Repeaters</span>
                        <span className="font-black text-slate-900">
                          {totalCounselling > 0 ? ((repeatersCounselling / totalCounselling) * 100).toFixed(0) : 0}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Department-Wise Counselling Breakdown Cards */}
                <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden space-y-4">
                  <div className="bg-[#1e3a5f] text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                        <Layers className="w-5 h-5 text-slate-200" />
                        <span>Department-Wise Counselling Distribution</span>
                      </h3>
                    </div>

                    {counsellingDeptFilter !== 'All' && (
                      <button
                        onClick={() => setCounsellingDeptFilter('All')}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 shadow-2xs cursor-pointer"
                      >
                        Reset Department Filter
                      </button>
                    )}
                  </div>

                  <div className="p-5 sm:p-6 pt-0">
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                      {deptList.map(deptName => {
                        const deptStudents = allCounsellingStudents.filter(s => s.lineDept === deptName);
                        const isSelected = counsellingDeptFilter === deptName;
                        const meta = DEPT_META[deptName] || DEPT_META['Overview'];
                        const IconComp = meta.icon;

                        return (
                          <button
                            key={deptName}
                            onClick={() => setCounsellingDeptFilter(isSelected ? 'All' : deptName)}
                            className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-md ring-2 ring-blue-300'
                                : 'bg-white hover:bg-slate-200/80 border-slate-300 shadow-2xs text-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 mb-2">
                              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700 border border-slate-200'
                              }`}>
                                <IconComp className="w-3.5 h-3.5" />
                              </div>
                              <span className={`text-base font-black font-mono px-2 py-0.5 rounded-md ${
                                isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-900 border border-slate-200'
                              }`}>
                                {deptStudents.length}
                              </span>
                            </div>
                            <div className="text-xs font-black truncate leading-tight" title={deptName}>
                              {deptName}
                            </div>
                            <div className={`text-[11px] font-bold mt-1 ${isSelected ? 'text-slate-200' : 'text-slate-500'}`}>
                              {totalCounselling > 0 ? ((deptStudents.length / totalCounselling) * 100).toFixed(0) : 0}% share
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Filter and Search Controls & Student Table */}
                <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden space-y-4">
                  <div className="bg-[#1e3a5f] text-white px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                        <Users className="w-5 h-5 text-slate-200" />
                        <span>
                          Verified Counselling Student Records ({filteredCounselling.length})
                        </span>
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {/* Counsellor Filter (Column S) */}
                      <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-300 shadow-2xs">
                        <UserCheck className="w-4 h-4 text-slate-700 shrink-0" />
                        <label htmlFor="counsel-counsellor-filter" className="text-xs font-bold text-slate-700 uppercase">
                          Counsellor:
                        </label>
                        <select
                          id="counsel-counsellor-filter"
                          value={counsellingCounsellorFilter}
                          onChange={(e) => setCounsellingCounsellorFilter(e.target.value)}
                          className="text-xs sm:text-sm font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer max-w-[150px] truncate"
                        >
                          <option value="All">All Counsellors</option>
                          {distinctCounsellors.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                          <option value="Unassigned">Unassigned / Pending</option>
                        </select>
                      </div>

                      {/* Department Filter */}
                      <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-300 shadow-2xs">
                        <Filter className="w-4 h-4 text-slate-700 shrink-0" />
                        <label htmlFor="counsel-dept-filter" className="text-xs font-bold text-slate-700 uppercase">
                          Dept:
                        </label>
                        <select
                          id="counsel-dept-filter"
                          value={counsellingDeptFilter}
                          onChange={(e) => setCounsellingDeptFilter(e.target.value)}
                          className="text-xs sm:text-sm font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
                        >
                          <option value="All">All Departments</option>
                          {deptList.map(d => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </div>

                      {/* Division Filter */}
                      <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-300 shadow-2xs">
                        <Building2 className="w-4 h-4 text-slate-700 shrink-0" />
                        <label htmlFor="counsel-div-filter" className="text-xs font-bold text-slate-700 uppercase">
                          Division:
                        </label>
                        <select
                          id="counsel-div-filter"
                          value={counsellingDivFilter}
                          onChange={(e) => setCounsellingDivFilter(e.target.value)}
                          className="text-xs sm:text-sm font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
                        >
                          <option value="All">All Divisions</option>
                          <option value="Kovilpatti">Kovilpatti</option>
                          <option value="Thoothukudi">Thoothukudi</option>
                          <option value="Tiruchendur">Tiruchendur</option>
                        </select>
                      </div>

                      {/* Search */}
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          placeholder="Search student, EMIS, school..."
                          value={counsellingSearch}
                          onChange={(e) => setCounsellingSearch(e.target.value)}
                          className="text-xs sm:text-sm pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400 w-full sm:w-52 font-medium"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 pt-0">
                    <div className="overflow-x-auto rounded-xl border-2 border-slate-300 max-h-[32rem] overflow-y-auto bg-white">
                      <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-[#1e3a5f] text-white font-black border-b-2 border-slate-400 sticky top-0 z-10">
                          <tr>
                            <th className="py-3 px-3.5 md:sticky md:left-0 md:z-30 bg-[#1e3a5f] w-12 text-center">S.No</th>
                            <th className="py-3 px-3.5 md:sticky md:left-12 md:z-30 bg-[#1e3a5f] md:shadow-[2px_0_5px_-2px_rgba(0,0,0,0.18)] min-w-44">
                              Student Name
                            </th>
                            <th className="py-3 px-3.5">EMIS ID</th>
                            <th className="py-3 px-3.5">Line Department</th>
                            <th className="py-3 px-3.5">Division</th>
                            <th className="py-3 px-3.5">Taluk</th>
                            <th className="py-3 px-3.5">Block</th>
                            <th className="py-3 px-3.5">School</th>
                            <th className="py-3 px-3.5">Class</th>
                            <th className="py-3 px-3.5">Absent Days</th>
                            <th className="py-3 px-3.5">Gender</th>
                            <th className="py-3 px-3.5">Contact No</th>
                            <th className="py-3 px-3.5">Repeater</th>
                            <th className="py-3 px-3.5 bg-rose-900 text-white font-black border-l border-r border-rose-800">
                              Counselling
                            </th>
                            <th className="py-3 px-3.5 min-w-44 bg-blue-900 text-white font-black border-l border-r border-blue-800">
                              Counselling By
                            </th>
                            <th className="py-3 px-3.5 min-w-44 bg-indigo-900 text-white font-black border-l border-r border-indigo-800">
                              Counsellor Name
                            </th>
                            <th className="py-3 px-3.5 min-w-36 bg-violet-900 text-white font-black border-l border-r border-violet-800">
                              Counselling Date
                            </th>
                            <th className="py-3 px-3.5 min-w-44 bg-teal-900 text-white font-black border-l border-r border-teal-800">
                              Transfer Request
                            </th>
                            <th className="py-3 px-3.5 min-w-48 bg-sky-900 text-white font-black border-l border-r border-sky-800">
                              Dropout Reason
                            </th>
                            <th className="py-3 px-3.5 min-w-44 bg-amber-900 text-white font-black border-l border-r border-amber-800">
                              Present Status
                            </th>
                            <th className="py-3 px-3.5 min-w-56 bg-amber-900 text-white font-black border-l border-r border-amber-800 whitespace-normal text-center">
                              BRTE / HM Remarks (Case Study)
                            </th>
                            <th className="py-3 px-3.5 min-w-56 bg-emerald-900 text-white font-black border-l border-r border-emerald-800 whitespace-normal text-center">
                              Dept / Counsellors Remarks
                            </th>
                          </tr>
                        </thead>
                      <tbody className="divide-y divide-slate-200 font-medium text-slate-800">
                        {filteredCounselling.map((st, idx) => {
                          const key = st.emisId || String(st.sNo);
                          return (
                            <tr key={`counsel-st-${key}-${idx}`} className="hover:bg-slate-50 transition-colors group">
                              <td className="py-3 px-3.5 text-slate-600 font-bold md:sticky md:left-0 md:z-20 bg-white group-hover:bg-slate-50 text-center">
                                {idx + 1}
                              </td>
                              <td className="py-3 px-3.5 font-black text-slate-900 md:sticky md:left-12 md:z-20 bg-white group-hover:bg-slate-50 md:shadow-[2px_0_5px_-2px_rgba(0,0,0,0.12)]">
                                {st.studentName}
                              </td>
                              <td className="py-3 px-3.5 font-mono text-slate-700 font-bold">{st.emisId || '—'}</td>
                              <td className="py-3 px-3.5">
                                <span className="px-2.5 py-1 rounded-md text-xs font-black bg-slate-100 text-slate-800 border border-slate-300">
                                  {st.lineDept}
                                </span>
                              </td>
                              <td className="py-3 px-3.5 font-bold text-slate-800">{st.division}</td>
                              <td className="py-3 px-3.5 font-medium text-slate-700">{st.taluk || '—'}</td>
                              <td className="py-3 px-3.5 font-medium text-slate-700">{st.block}</td>
                              <td className="py-3 px-3.5 font-medium text-slate-700 max-w-xs truncate" title={st.school}>
                                {st.school}
                              </td>
                              <td className="py-3 px-3.5 text-center font-bold text-slate-800">
                                {st.std ? `Std ${st.std}` : '—'}
                              </td>
                              <td className="py-3 px-3.5 text-center font-bold text-slate-800 font-mono">
                                {st.absentDays || '—'}
                              </td>
                              <td className="py-3 px-3.5 font-semibold text-slate-700">{st.gender || '—'}</td>
                              <td className="py-3 px-3.5 font-mono text-slate-700">{st.contactNo || '—'}</td>
                              <td className="py-3 px-3.5 text-center">
                                {st.isRepeater ? (
                                  <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-900 font-black text-xs border border-purple-300">
                                    Yes
                                  </span>
                                ) : (
                                  <span className="text-slate-400 text-xs">No</span>
                                )}
                              </td>
                              <td className="py-3 px-3.5 bg-rose-50 text-center border-l border-r border-rose-200">
                                <span className="px-2.5 py-1 rounded-md bg-rose-600 text-white font-black text-xs shadow-2xs">
                                  Yes
                                </span>
                              </td>

                              {/* Editable Counselling By (Column T) Dropdown */}
                              <td className="py-2 px-3 bg-blue-50/50 border-l border-r border-blue-200">
                                <select
                                  value={st.counsellingBy || ''}
                                  onChange={(e) => handleCounsellingByChange(key, e.target.value)}
                                  className="w-full min-w-[170px] text-xs font-bold py-1.5 px-2.5 rounded-lg border-2 border-blue-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs cursor-pointer"
                                  title="Counselling By (Sourced from Tracker Sheet Column T)"
                                >
                                  <option value="">Not Assigned</option>
                                  {dynamicCounsellingByOptions.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                  {st.counsellingBy && !dynamicCounsellingByOptions.includes(st.counsellingBy) && (
                                    <option value={st.counsellingBy}>{st.counsellingBy}</option>
                                  )}
                                </select>
                              </td>

                              {/* Editable Counsellor Name (Column U) */}
                              <td className="py-2 px-3 bg-indigo-50/50 border-l border-r border-indigo-200">
                                <input
                                  type="text"
                                  value={st.counsellorName || ''}
                                  placeholder="Counsellor name..."
                                  onChange={(e) => handleCounsellorNameChange(key, e.target.value)}
                                  onBlur={() => void flushPendingSyncs(false)}
                                  className="w-full min-w-[150px] text-xs font-bold py-1 px-2 rounded-lg border-2 border-indigo-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs placeholder:text-slate-400 placeholder:italic"
                                  title="Counsellor Name (Column U in Google Sheet)"
                                />
                              </td>

                              {/* Editable Counselling Date (Column V) */}
                              <td className="py-2 px-3 bg-violet-50/50 border-l border-r border-violet-200">
                                <input
                                  type="text"
                                  value={st.counsellingDate || ''}
                                  placeholder="Date..."
                                  onChange={(e) => handleCounsellingDateChange(key, e.target.value)}
                                  onBlur={() => void flushPendingSyncs(false)}
                                  className="w-full min-w-[120px] text-xs font-bold py-1 px-2 rounded-lg border-2 border-violet-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 shadow-2xs placeholder:text-slate-400 placeholder:italic"
                                  title="Counselling Given Date (Column V in Google Sheet)"
                                />
                              </td>

                              {/* Editable Transfer Request Department (Column R) */}
                              <td className="py-2 px-3 bg-teal-50/50 border-l border-r border-teal-200">
                                <select
                                  value={st.transferRequestDept || ''}
                                  onChange={(e) => handleTransferDeptChange(key, e.target.value)}
                                  className="w-full min-w-[150px] text-xs font-bold py-1 px-2 rounded-lg border-2 border-teal-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-2xs cursor-pointer"
                                  title="Request to Transfer Case to another Department"
                                >
                                  <option value="">No Transfer</option>
                                  {deptList.map(d => (
                                    <option key={d} value={d}>Transfer to {d}</option>
                                  ))}
                                </select>
                              </td>

                              {/* Editable Dropout Reason */}
                              <td className="py-2 px-3 bg-sky-50/40 border-l border-r border-sky-200">
                                <input
                                  type="text"
                                  value={st.dropoutReason || ''}
                                  placeholder="Dropout reason..."
                                  onChange={(e) => handleDropoutReasonChange(key, e.target.value)}
                                  onBlur={() => void flushPendingSyncs(false)}
                                  className="w-full min-w-[150px] text-xs font-bold py-1.5 px-2.5 rounded-lg border-2 border-sky-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs placeholder:text-slate-400 placeholder:italic"
                                  title="Dropout Reason"
                                />
                              </td>

                              {/* Editable Present Status */}
                              <td className="py-2 px-3 bg-amber-50/50 border-l border-r border-amber-200">
                                <select
                                  value={st.status || ''}
                                  onChange={(e) => handleStatusChange(key, e.target.value)}
                                  className="w-full min-w-[140px] text-xs font-bold py-1.5 px-2.5 rounded-lg border-2 border-amber-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-2xs cursor-pointer"
                                  title="Present Status (Column W in Google Sheet)"
                                >
                                  {PRESENT_STATUS_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                  {!PRESENT_STATUS_OPTIONS.includes(st.status) && (
                                    <option value={st.status}>{st.status}</option>
                                  )}
                                </select>
                              </td>

                              {/* Editable BRTE / HM Remarks (Case Study) [Column X] - Wrap Text */}
                              <td className="py-2 px-3 bg-amber-50/50 border-l border-r border-amber-200 whitespace-normal break-words align-top">
                                <textarea
                                  rows={2}
                                  value={st.brteRemarks || ''}
                                  placeholder="BRTE / HM Case Study..."
                                  onChange={(e) => handleBrteRemarksChange(key, e.target.value)}
                                  onBlur={() => void flushPendingSyncs(false)}
                                  className="w-full min-w-[200px] max-w-sm text-xs font-semibold py-1.5 px-2.5 rounded-lg border-2 border-amber-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-2xs placeholder:text-slate-400 placeholder:italic resize-y whitespace-pre-wrap break-words leading-relaxed"
                                  title="BRTE / HM Remarks Case Study (Column X in Google Sheet) — Wrap Text"
                                />
                              </td>

                              {/* Editable Department / Counsellors Remarks [Column Y] - Wrap Text */}
                              <td className="py-2 px-3 bg-emerald-50/50 border-l border-r border-emerald-200 whitespace-normal break-words align-top">
                                <textarea
                                  rows={2}
                                  value={st.deptRemarks || ''}
                                  placeholder="Dept / Counsellor Remarks..."
                                  onChange={(e) => handleDeptRemarksChange(key, e.target.value)}
                                  onBlur={() => void flushPendingSyncs(false)}
                                  className="w-full min-w-[200px] max-w-sm text-xs font-semibold py-1.5 px-2.5 rounded-lg border-2 border-emerald-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs placeholder:text-slate-400 placeholder:italic resize-y whitespace-pre-wrap break-words leading-relaxed"
                                  title="Department / Counsellors Remarks (Column Y in Google Sheet) — Wrap Text"
                                />
                              </td>
                            </tr>
                          );
                        })}
                        {filteredCounselling.length === 0 && (
                          <tr>
                            <td colSpan={22} className="py-12 text-center text-slate-500 font-bold">
                              No counselling cases match the selected filters.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ======================================================== */}
          {/* COUNSELLOR SPECIFIC SLICERS (DCPO / ICTC / PAD) */}
          {/* ======================================================== */}
          {(selectedSlicer === 'DCPO Counsellors' || selectedSlicer === 'ICTC Counsellors' || selectedSlicer === 'PAD Counsellors') && (
            !authenticatedDepts[selectedSlicer] ? (
              <DepartmentLoginForm
                key={selectedSlicer}
                departmentName={selectedSlicer}
                credentials={deptCredentials[selectedSlicer] || DEFAULT_DEPARTMENT_CREDENTIALS[selectedSlicer]}
                departmentMeta={DEPT_META[selectedSlicer]}
                onLoginSuccess={(userId) => handleDepartmentLoginSuccess(selectedSlicer, userId)}
                onCancel={() => setSelectedSlicer('Counselling Overview')}
              />
            ) : (
            <div className="space-y-6">
              {/* Authorized Counsellor Session Banner */}
              <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl p-3 sm:px-5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1e3a5f] text-white flex items-center justify-center font-bold shadow-xs">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-black text-slate-900 uppercase tracking-wider block">
                      Authorized Counsellor Session
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-800">
                      Logged in as: <span className="font-mono font-black">{deptCredentials[selectedSlicer]?.userId || 'counsellor'}</span> • {selectedSlicer}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDepartmentLogout(selectedSlicer)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-white hover:bg-rose-50 text-rose-700 hover:text-rose-800 border border-rose-300 shadow-2xs transition-colors cursor-pointer"
                  title={`Lock ${selectedSlicer} and logout`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Lock / Logout</span>
                </button>
              </div>

              <CounsellorSlicerView
                agencyName={selectedSlicer}
                allStudents={allStudents}
                deptList={deptList}
                dynamicCounsellingByOptions={dynamicCounsellingByOptions}
                selectedMonth={selectedMonth}
                presentStatusOptions={PRESENT_STATUS_OPTIONS}
                handleCounsellingChange={handleCounsellingChange}
                handleCounsellingByChange={handleCounsellingByChange}
                handleCounsellorNameChange={handleCounsellorNameChange}
                handleCounsellingDateChange={handleCounsellingDateChange}
                handleTransferDeptChange={handleTransferDeptChange}
                handleDropoutReasonChange={handleDropoutReasonChange}
                handleStatusChange={handleStatusChange}
                handleBrteRemarksChange={handleBrteRemarksChange}
                handleDeptRemarksChange={handleDeptRemarksChange}
                onFieldBlur={() => void flushPendingSyncs(false)}
                exportStudentsToExcel={exportStudentsToExcel}
                exportStudentsToWord={exportStudentsToWord}
              />
            </div>
            )
          )}

          {/* ======================================================== */}
          {/* 4. REVENUE DEPARTMENT (TALUK-WISE SOURCED FROM COL C) */}
          {/* ======================================================== */}
          {selectedSlicer === 'Revenue Department' && (
            !authenticatedDepts['Revenue Department'] ? (
              <DepartmentLoginForm
                departmentName="Revenue Department"
                credentials={deptCredentials['Revenue Department'] || DEFAULT_DEPARTMENT_CREDENTIALS['Revenue Department']}
                departmentMeta={DEPT_META['Revenue Department']}
                onLoginSuccess={(userId) => handleDepartmentLoginSuccess('Revenue Department', userId)}
                onCancel={() => setSelectedSlicer('Line Department Overview')}
              />
            ) : (
            <div className="space-y-6">
              
              {/* Authorized Department Session Banner */}
              <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl p-3 sm:px-5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1e3a5f] text-white flex items-center justify-center font-bold shadow-xs">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-black text-slate-900 uppercase tracking-wider block">
                      Authorized Department Session
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-800">
                      Logged in as: <span className="font-mono font-black">{deptCredentials['Revenue Department']?.userId || 'revenue_dept'}</span> • Revenue Department
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDepartmentLogout('Revenue Department')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-white hover:bg-rose-50 text-rose-700 hover:text-rose-800 border border-rose-300 shadow-2xs transition-colors cursor-pointer"
                  title="Lock Revenue Department and logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Lock / Logout</span>
                </button>
              </div>

              {/* Header and Download Controls */}
              <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="bg-[#1e3a5f] text-white p-5 sm:p-6 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                      <Landmark className="w-6 h-6 text-slate-200" />
                      <span>Revenue Department — Taluk-Wise Dashboard</span>
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => exportStudentsToExcel(revenueStudents, `Revenue_Department_Students_${selectedMonth}`)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                      title="Download Excel format"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      <span>Excel (.xlsx)</span>
                    </button>

                    <button
                      onClick={() => exportStudentsToWord(revenueStudents, `Revenue_Department_Students_${selectedMonth}`)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                      title="Download Word format"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Word (.doc)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 4 Summary Boxes for Revenue Department with uniform light grey boxes and #1e3a5f headers */}
              {(() => {
                const repCount = revenueStudents.filter(s => s.isRepeater).length;
                const reEnrCount = revenueStudents.filter(s => s.isReEnrolled).length;
                const counselCount = revenueStudents.filter(s => s.isCounsellingNeeded).length;

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                      <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                        Potential Dropout
                      </div>
                      <div className="p-4">
                        <div className="text-3xl sm:text-4xl font-black text-slate-900 font-mono tracking-tight">
                          {revenueStudents.length}
                        </div>
                        <div className="text-xs sm:text-sm text-slate-700 mt-1.5 font-bold">
                          Revenue Department Caseload
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                      <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                        Re-Enrolled
                      </div>
                      <div className="p-4">
                        <div className="text-3xl sm:text-4xl font-black text-slate-900 font-mono tracking-tight">
                          {reEnrCount}
                        </div>
                        <div className="text-xs sm:text-sm text-slate-700 mt-1.5 font-bold">
                          Re-enrolled in School
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                      <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                        Repeaters
                      </div>
                      <div className="p-4">
                        <div className="text-3xl sm:text-4xl font-black text-slate-900 font-mono tracking-tight">
                          {repCount}
                        </div>
                        <div className="text-[11px] font-bold text-emerald-800 mt-1">
                          Re-Enrolled in Repeaters: <span className="font-black font-mono">{revenueStudents.filter(s => s.isRepeater && s.isReEnrolled).length}</span>
                        </div>
                        <div className="text-xs sm:text-sm text-slate-700 mt-1 font-bold">
                          Repeaters Caseload
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                      <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                        Counselling Needed
                      </div>
                      <div className="p-4">
                        <div className="text-3xl sm:text-4xl font-black text-slate-900 font-mono tracking-tight">
                          {counselCount}
                        </div>
                        <div className="text-xs sm:text-sm text-slate-700 mt-1.5 font-bold">
                          Guidance Required
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Incoming Case Transfer Requests Received Box (Column Q) */}
              {(() => {
                const incomingTransfers = allStudents.filter(
                  s => s.transferRequestDept &&
                       s.transferRequestDept.trim().toLowerCase() === 'revenue department' &&
                       s.lineDept.trim().toLowerCase() !== 'revenue department'
                );

                return (
                  <div className={`border-2 rounded-2xl p-4 sm:p-5 shadow-sm transition-all ${
                    incomingTransfers.length > 0 
                      ? 'bg-amber-50/80 border-amber-300' 
                      : 'bg-slate-100 border-slate-300'
                  }`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shadow-xs shrink-0 ${
                          incomingTransfers.length > 0 ? 'bg-amber-600 text-white' : 'bg-[#1e3a5f] text-white'
                        }`}>
                          <ArrowRightLeft className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-slate-900 uppercase tracking-wider">
                              Case Transfer Requests (Col Q)
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-black shadow-2xs ${
                              incomingTransfers.length > 0 
                                ? 'bg-amber-600 text-white' 
                                : 'bg-slate-200 text-slate-700 border border-slate-300'
                            }`}>
                              {incomingTransfers.length} {incomingTransfers.length === 1 ? 'Case' : 'Cases'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 font-bold mt-0.5">
                            {incomingTransfers.length > 0
                              ? `${incomingTransfers.length} student ${incomingTransfers.length === 1 ? 'case' : 'cases'} requested by other line departments to be transferred to Revenue Department`
                              : 'No pending case transfer requests received from other departments'}
                          </p>
                        </div>
                      </div>

                      {incomingTransfers.length > 0 && (
                        <button
                          onClick={() => setDeptShowTransferMap(prev => ({ ...prev, 'Revenue Department': !prev['Revenue Department'] }))}
                          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-black bg-white hover:bg-amber-100 text-amber-950 border border-amber-300 shadow-2xs transition-colors cursor-pointer"
                        >
                          <Inbox className="w-4 h-4" />
                          <span>{deptShowTransferMap['Revenue Department'] ? 'Hide Requests' : `View ${incomingTransfers.length} Incoming Cases`}</span>
                        </button>
                      )}
                    </div>

                    {incomingTransfers.length > 0 && deptShowTransferMap['Revenue Department'] && (
                      <div className="mt-4 overflow-x-auto rounded-xl border border-amber-300 bg-white shadow-2xs max-h-80 overflow-y-auto">
                        <table className="w-full text-left text-xs whitespace-nowrap">
                          <thead className="bg-amber-900 text-white font-bold sticky top-0 z-10">
                            <tr>
                              <th className="py-2.5 px-3">S.No</th>
                              <th className="py-2.5 px-3">Student Name</th>
                              <th className="py-2.5 px-3">EMIS ID</th>
                              <th className="py-2.5 px-3">Current Assigned Dept</th>
                              <th className="py-2.5 px-3">Taluk</th>
                              <th className="py-2.5 px-3">Block</th>
                              <th className="py-2.5 px-3">School</th>
                              <th className="py-2.5 px-3">Dropout Reason</th>
                              <th className="py-2.5 px-3">Present Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-amber-100 text-slate-800">
                            {incomingTransfers.map((st, idx) => (
                              <tr key={`inc-rev-${st.emisId || st.sNo}-${idx}`} className="hover:bg-amber-50/60 transition-colors">
                                <td className="py-2 px-3 font-bold text-slate-600">{idx + 1}</td>
                                <td className="py-2 px-3 font-black text-slate-900">{st.studentName}</td>
                                <td className="py-2 px-3 font-mono text-slate-700">{st.emisId || '-'}</td>
                                <td className="py-2 px-3">
                                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold border border-slate-300">
                                    {st.lineDept}
                                  </span>
                                </td>
                                <td className="py-2 px-3 font-bold text-slate-800">{st.taluk}</td>
                                <td className="py-2 px-3">{st.block}</td>
                                <td className="py-2 px-3 max-w-xs truncate">{st.school}</td>
                                <td className="py-2 px-3 max-w-xs truncate">{st.dropoutReason || '-'}</td>
                                <td className="py-2 px-3 font-bold">{st.status}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Taluk-Wise Breakdown Table (Just like the blockwise breakdown in Division slicer) */}
              <div className="bg-slate-100 border-2 border-slate-300 rounded-3xl shadow-sm overflow-hidden text-slate-800 space-y-4">
                <div className="bg-[#1e3a5f] text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-slate-200" />
                      <span>Taluk-Wise Breakdown — Revenue Department</span>
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {revenueTalukFilter !== 'All' && (
                      <button
                        onClick={() => setRevenueTalukFilter('All')}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 shadow-2xs cursor-pointer"
                      >
                        Reset Filter ({revenueTalukFilter})
                      </button>
                    )}
                    <span className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-white/15 border border-white/25 shadow-2xs">
                      {revenueTalukSummaries.length} Taluks
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6 pt-0 space-y-4">
                  {/* Full Width Taluk Breakdown Table */}
                  <div className="overflow-x-auto rounded-2xl border-2 border-slate-300 bg-white shadow-2xs">
                    <table className="w-full text-left text-sm min-w-[720px]">
                      <thead className="bg-[#1e3a5f] text-white font-black border-b-2 border-slate-400">
                        <tr>
                          <th className="py-3.5 px-4 sm:px-6 whitespace-nowrap">Taluk Name</th>
                          <th className="py-3.5 px-4 text-center whitespace-nowrap">Potential Dropouts</th>
                          <th className="py-3.5 px-4 text-center whitespace-nowrap">Repeaters</th>
                          <th className="py-3.5 px-4 text-center whitespace-nowrap">Re-Enrolled</th>
                          <th className="py-3.5 px-4 text-center whitespace-nowrap">Counselling Needed</th>
                          <th className="py-3.5 px-4 text-center whitespace-nowrap">Status Not Updated</th>
                          <th className="py-3.5 px-4 text-center whitespace-nowrap">Department Share</th>
                          <th className="py-3.5 px-4 text-right whitespace-nowrap">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 font-medium text-slate-800">
                        {revenueTalukSummaries.map((taluk) => {
                          const isSelected = revenueTalukFilter === taluk.name;
                          const pct = revenueStudents.length > 0 ? ((taluk.potentialDropout / revenueStudents.length) * 100).toFixed(1) : '0';
                          return (
                            <tr 
                              key={taluk.name} 
                              className={`transition-colors cursor-pointer ${
                                isSelected ? 'bg-teal-50 font-bold' : 'hover:bg-slate-100/80'
                              }`}
                              onClick={() => setRevenueTalukFilter(isSelected ? 'All' : taluk.name)}
                            >
                              <td className="py-3.5 px-4 sm:px-6 font-black text-slate-900 text-base whitespace-nowrap flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-teal-700" />
                                <span>{taluk.name}</span>
                              </td>
                              <td className="py-3.5 px-4 text-center font-black text-slate-900 text-base whitespace-nowrap">
                                {taluk.potentialDropout}
                              </td>
                              <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                <span className="px-3 py-1 rounded-md bg-purple-100 text-purple-950 font-black text-xs border border-purple-300">
                                  {taluk.repeaters}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                <span className="px-3 py-1 rounded-md bg-emerald-100 text-emerald-950 font-black text-xs border border-emerald-300">
                                  {taluk.reEnrolled}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                <span className="px-3 py-1 rounded-md bg-rose-100 text-rose-950 font-black text-xs border border-rose-300">
                                  {taluk.counsellingNeeded}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-900 font-bold text-xs border border-slate-300">
                                  {taluk.statusNotUpdated}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center font-bold text-slate-700 whitespace-nowrap">
                                {pct}%
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setRevenueTalukFilter(isSelected ? 'All' : taluk.name);
                                  }}
                                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors shadow-2xs cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                                      : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
                                  }`}
                                >
                                  <span>{isSelected ? 'Active' : 'Filter Taluk'}</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot className="bg-slate-200 font-black text-slate-900 border-t-2 border-slate-300">
                        <tr>
                          <td className="py-3 px-4 sm:px-6 text-sm whitespace-nowrap">
                            Total (Revenue Department)
                          </td>
                          <td className="py-3 px-4 text-center font-black text-base whitespace-nowrap">
                            {revenueStudents.length}
                          </td>
                          <td className="py-3 px-4 text-center font-black text-base text-purple-950 whitespace-nowrap">
                            {revenueStudents.filter(s => s.isRepeater).length}
                          </td>
                          <td className="py-3 px-4 text-center font-black text-base text-emerald-950 whitespace-nowrap">
                            {revenueStudents.filter(s => s.isReEnrolled).length}
                          </td>
                          <td className="py-3 px-4 text-center font-black text-base text-rose-950 whitespace-nowrap">
                            {revenueStudents.filter(s => s.isCounsellingNeeded).length}
                          </td>
                          <td className="py-3 px-4 text-center font-black text-base text-slate-900 whitespace-nowrap">
                            {revenueStudents.filter(s => s.isStatusNotUpdated).length}
                          </td>
                          <td className="py-3 px-4 text-center font-black text-slate-900 whitespace-nowrap">
                            100%
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap"></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>

              {/* Taluk-Wise Student Directory with ALL Columns and Editable Fields */}
              {(() => {
                const distinctRevenueTaluks = Array.from(
                  new Set(revenueStudents.map(s => (s.taluk || '').trim()).filter(Boolean))
                ).sort((a, b) => a.localeCompare(b));

                const filteredTalukStudents = revenueStudents
                  .filter((st) => {
                    const matchTaluk = revenueTalukFilter === 'All' || st.taluk === revenueTalukFilter;
                    const matchSearch = !revenueSearch ||
                      st.studentName.toLowerCase().includes(revenueSearch.toLowerCase()) ||
                      st.school.toLowerCase().includes(revenueSearch.toLowerCase()) ||
                      st.block.toLowerCase().includes(revenueSearch.toLowerCase()) ||
                      st.taluk.toLowerCase().includes(revenueSearch.toLowerCase()) ||
                      (st.counsellingBy && st.counsellingBy.toLowerCase().includes(revenueSearch.toLowerCase())) ||
                      (st.counsellorName && st.counsellorName.toLowerCase().includes(revenueSearch.toLowerCase())) ||
                      (st.emisId && st.emisId.includes(revenueSearch));
                    return matchTaluk && matchSearch;
                  })
                  .sort((a, b) => {
                    // Alphabetic order of the Taluk name
                    const talukA = (a.taluk || '').trim();
                    const talukB = (b.taluk || '').trim();
                    const talukCmp = talukA.localeCompare(talukB);
                    if (talukCmp !== 0) return talukCmp;
                    return (a.studentName || '').localeCompare(b.studentName || '');
                  });

                return (
                  <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden space-y-4">
                    <div className="bg-[#1e3a5f] text-white px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                          <Users className="w-5 h-5 text-slate-200" />
                          <span>
                            Taluk Student Records ({filteredTalukStudents.length})
                            {revenueTalukFilter !== 'All' && ` — ${revenueTalukFilter}`}
                          </span>
                        </h3>
                        <p className="text-xs text-slate-300 font-medium mt-0.5">
                          Sorted alphabetically by Taluk Name
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {/* Taluk-Wise Filter Dropdown */}
                        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-300 shadow-2xs">
                          <MapPin className="w-3.5 h-3.5 text-teal-800 shrink-0" />
                          <label htmlFor="revenue-taluk-select" className="text-xs font-black text-slate-800 uppercase tracking-wider">
                            Taluk:
                          </label>
                          <select
                            id="revenue-taluk-select"
                            value={revenueTalukFilter}
                            onChange={(e) => setRevenueTalukFilter(e.target.value)}
                            className="text-xs sm:text-sm font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer pr-1"
                            title="Filter students by Taluk"
                          >
                            <option value="All">All Taluks ({revenueStudents.length})</option>
                            {distinctRevenueTaluks.map(t => {
                              const count = revenueStudents.filter(s => (s.taluk || '').trim() === t).length;
                              return (
                                <option key={t} value={t}>
                                  {t} ({count})
                                </option>
                              );
                            })}
                          </select>
                        </div>

                        {revenueTalukFilter !== 'All' && (
                          <button
                            onClick={() => setRevenueTalukFilter('All')}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/20 hover:bg-white/30 text-white border border-white/30 shadow-2xs cursor-pointer transition-colors"
                          >
                            Reset Taluk
                          </button>
                        )}

                        <div className="relative">
                          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            placeholder="Filter taluk, name, school..."
                            value={revenueSearch}
                            onChange={(e) => setRevenueSearch(e.target.value)}
                            className="text-xs sm:text-sm pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400 w-full sm:w-60 font-medium shadow-2xs"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 pt-0">
                      {/* Table with Frozen Student Name on Laptop and All Columns */}
                      <div className="overflow-x-auto rounded-xl border-2 border-slate-300 max-h-[32rem] overflow-y-auto bg-white">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                          <thead className="bg-[#1e3a5f] text-white font-black border-b-2 border-slate-400 sticky top-0 z-10">
                          <tr>
                            <th className="py-3 px-3.5 md:sticky md:left-0 md:z-30 bg-[#1e3a5f] w-12 text-center">S.No</th>
                            <th className="py-3 px-3.5 md:sticky md:left-12 md:z-30 bg-[#1e3a5f] md:shadow-[2px_0_5px_-2px_rgba(0,0,0,0.18)] min-w-44">
                              Student Name
                            </th>
                            <th className="py-3 px-3.5">EMIS ID</th>
                            <th className="py-3 px-3.5">Taluk</th>
                            <th className="py-3 px-3.5">Division</th>
                            <th className="py-3 px-3.5">Block</th>
                            <th className="py-3 px-3.5">School</th>
                            <th className="py-3 px-3.5">Class</th>
                            <th className="py-3 px-3.5">Absent Days</th>
                            <th className="py-3 px-3.5">Gender</th>
                            <th className="py-3 px-3.5">Repeater</th>
                            <th className="py-3 px-3.5 min-w-32 bg-rose-900 text-white font-black border-l border-r border-rose-800">
                              Counselling
                            </th>
                            <th className="py-3 px-3.5 min-w-44 bg-blue-900 text-white font-black border-l border-r border-blue-800">
                              Counselling By
                            </th>
                            <th className="py-3 px-3.5 min-w-44 bg-indigo-900 text-white font-black border-l border-r border-indigo-800">
                              Counsellor Name
                            </th>
                            <th className="py-3 px-3.5 min-w-36 bg-violet-900 text-white font-black border-l border-r border-violet-800">
                              Counselling Date
                            </th>
                            <th className="py-3 px-3.5 min-w-44 bg-teal-900 text-white font-black border-l border-r border-teal-800">
                              Transfer Request
                            </th>
                            <th className="py-3 px-3.5 min-w-56 bg-sky-900 text-white font-black border-l border-r border-sky-800">
                              Dropout Reason
                            </th>
                            <th className="py-3 px-3.5 min-w-48 bg-amber-900 text-white font-black border-l border-r border-amber-800">
                              Present Status
                            </th>
                            <th className="py-3 px-3.5">Contact No</th>
                            <th className="py-3 px-3.5 min-w-56 bg-amber-900 text-white font-black border-l border-r border-amber-800 whitespace-normal text-center">
                              BRTE / HM Remarks (Case Study)
                            </th>
                            <th className="py-3 px-3.5 min-w-56 bg-emerald-900 text-white font-black border-l border-r border-emerald-800 whitespace-normal text-center">
                              Dept / Counsellors Remarks
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 font-medium text-slate-800">
                          {filteredTalukStudents.map((st, idx) => {
                            const key = st.emisId || String(st.sNo);
                            const counsellingVal = (st.counsellingRequired === 'Yes' || st.isCounsellingNeeded) ? 'Yes' : 'No';
                            return (
                              <tr key={`rev-${key}-${idx}`} className="hover:bg-slate-50 transition-colors group">
                                <td className="py-2.5 px-3.5 font-bold text-slate-600 md:sticky md:left-0 md:z-20 bg-white group-hover:bg-slate-50 text-center">
                                  {st.sNo}
                                </td>
                                <td className="py-2.5 px-3.5 font-black text-slate-900 md:sticky md:left-12 md:z-20 bg-white group-hover:bg-slate-50 md:shadow-[2px_0_5px_-2px_rgba(0,0,0,0.12)]">
                                  {st.studentName}
                                </td>
                                <td className="py-2.5 px-3.5 text-slate-700 font-bold">{st.emisId || '-'}</td>
                                <td className="py-2.5 px-3.5 font-bold text-teal-900 bg-teal-50/60">{st.taluk}</td>
                                <td className="py-2.5 px-3.5 text-slate-700">{st.division}</td>
                                <td className="py-2.5 px-3.5 font-bold text-slate-800">{st.block}</td>
                                <td className="py-2.5 px-3.5 text-slate-700 max-w-xs truncate">{st.school}</td>
                                <td className="py-2.5 px-3.5 text-slate-800 font-bold">
                                  Std {st.std} {st.sec ? `(${st.sec})` : ''}
                                </td>
                                <td className="py-2.5 px-3.5 text-slate-800 font-bold font-mono text-center">
                                  {st.absentDays || '-'}
                                </td>
                                <td className="py-2.5 px-3.5 text-slate-700">{st.gender}</td>
                                <td className="py-2.5 px-3.5">
                                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                    st.isRepeater
                                      ? 'bg-purple-100 text-purple-900 border border-purple-300'
                                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                                  }`}>
                                    {st.repeaterStatus}
                                  </span>
                                </td>

                                {/* EDITABLE COUNSELLING DROPDOWN FOR OFFICIALS (YES / NO) */}
                                <td className="py-2 px-3 bg-rose-50/50 border-l border-r border-rose-200">
                                  <select
                                    value={counsellingVal}
                                    onChange={(e) => handleCounsellingChange(key, e.target.value)}
                                    className={`w-full min-w-[85px] text-sm font-bold py-1.5 px-2.5 rounded-lg border-2 shadow-2xs cursor-pointer ${
                                      counsellingVal === 'Yes'
                                        ? 'border-rose-400 bg-rose-50 text-rose-950 focus:ring-2 focus:ring-rose-500'
                                        : 'border-slate-300 bg-white text-slate-800 focus:ring-2 focus:ring-slate-400'
                                    }`}
                                    title="Edit Counselling Needed (Yes/No)"
                                  >
                                    <option value="Yes">Yes</option>
                                    <option value="No">No</option>
                                  </select>
                                </td>

                                {/* EDITABLE COUNSELLING BY (COLUMN T) DROPDOWN */}
                                <td className="py-2 px-3 bg-blue-50/50 border-l border-r border-blue-200">
                                  <select
                                    value={st.counsellingBy || ''}
                                    onChange={(e) => handleCounsellingByChange(key, e.target.value)}
                                    className="w-full min-w-[170px] text-xs font-bold py-1.5 px-2.5 rounded-lg border-2 border-blue-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs cursor-pointer"
                                    title="Counselling By (Sourced from Tracker Sheet Column T)"
                                  >
                                    <option value="">Not Assigned</option>
                                    {dynamicCounsellingByOptions.map((opt) => (
                                      <option key={opt} value={opt}>
                                        {opt}
                                      </option>
                                    ))}
                                    {st.counsellingBy && !dynamicCounsellingByOptions.includes(st.counsellingBy) && (
                                      <option value={st.counsellingBy}>{st.counsellingBy}</option>
                                    )}
                                  </select>
                                </td>

                                {/* EDITABLE COUNSELLOR NAME (COLUMN U) */}
                                <td className="py-2 px-3 bg-indigo-50/50 border-l border-r border-indigo-200">
                                  <input
                                    type="text"
                                    value={st.counsellorName || ''}
                                    placeholder="Counsellor name..."
                                    onChange={(e) => handleCounsellorNameChange(key, e.target.value)}
                                    onBlur={() => void flushPendingSyncs(false)}
                                    className="w-full min-w-[150px] text-xs font-bold py-1 px-2 rounded-lg border-2 border-indigo-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs placeholder:text-slate-400 placeholder:italic"
                                    title="Counsellor Name (Column U in Google Sheet)"
                                  />
                                </td>

                                {/* EDITABLE COUNSELLING DATE (COLUMN V) */}
                                <td className="py-2 px-3 bg-violet-50/50 border-l border-r border-violet-200">
                                  <input
                                    type="text"
                                    value={st.counsellingDate || ''}
                                    placeholder="Date..."
                                    onChange={(e) => handleCounsellingDateChange(key, e.target.value)}
                                    onBlur={() => void flushPendingSyncs(false)}
                                    className="w-full min-w-[120px] text-xs font-bold py-1 px-2 rounded-lg border-2 border-violet-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 shadow-2xs placeholder:text-slate-400 placeholder:italic"
                                    title="Counselling Given Date (Column V in Google Sheet)"
                                  />
                                </td>

                                {/* EDITABLE TRANSFER REQUEST DEPARTMENT (COLUMN R) */}
                                <td className="py-2 px-3 bg-teal-50/50 border-l border-r border-teal-200">
                                  <select
                                    value={st.transferRequestDept || ''}
                                    onChange={(e) => handleTransferDeptChange(key, e.target.value)}
                                    className="w-full min-w-[150px] text-xs font-bold py-1 px-2 rounded-lg border-2 border-teal-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-2xs cursor-pointer"
                                    title="Request to Transfer Case to another Department"
                                  >
                                    <option value="">No Transfer</option>
                                    {deptList.map(d => (
                                      <option key={d} value={d}>Transfer to {d}</option>
                                    ))}
                                  </select>
                                </td>

                                {/* EDITABLE DROPOUT REASON FOR OFFICIALS */}
                                <td className="py-2 px-3 bg-sky-50/40 border-l border-r border-sky-200">
                                  <input
                                    type="text"
                                    value={st.dropoutReason || ''}
                                    placeholder="Enter dropout reason..."
                                    onChange={(e) => handleDropoutReasonChange(key, e.target.value)}
                                    onBlur={() => void flushPendingSyncs(false)}
                                    className="w-full min-w-[200px] text-sm py-1.5 px-3 rounded-lg border-2 border-sky-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs font-medium placeholder:text-slate-400 placeholder:italic"
                                    title="Edit Dropout Reason"
                                  />
                                </td>

                                {/* EDITABLE PRESENT STATUS DROPDOWN FOR OFFICIALS */}
                                <td className="py-2 px-3 bg-amber-50/50 border-l border-r border-amber-200">
                                  <select
                                    value={st.status}
                                    onChange={(e) => handleStatusChange(key, e.target.value)}
                                    className="w-full text-sm font-bold py-1.5 px-2.5 rounded-lg border-2 border-amber-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-2xs cursor-pointer"
                                  >
                                    {PRESENT_STATUS_OPTIONS.map((opt) => (
                                      <option key={opt} value={opt}>
                                        {opt}
                                      </option>
                                    ))}
                                    {!PRESENT_STATUS_OPTIONS.includes(st.status) && (
                                      <option value={st.status}>{st.status}</option>
                                    )}
                                  </select>
                                </td>

                                <td className="py-2.5 px-3.5 text-sm text-slate-800 font-bold">{st.contactNo || '-'}</td>

                                {/* EDITABLE BRTE / HM REMARKS (COL X) - WRAP TEXT */}
                                <td className="py-2 px-3 bg-amber-50/50 border-l border-r border-amber-200 whitespace-normal break-words align-top">
                                  <textarea
                                    rows={2}
                                    value={st.brteRemarks || ''}
                                    placeholder="BRTE / HM Case Study..."
                                    onChange={(e) => handleBrteRemarksChange(key, e.target.value)}
                                    onBlur={() => void flushPendingSyncs(false)}
                                    className="w-full min-w-[200px] max-w-sm text-xs font-semibold py-1.5 px-3 rounded-lg border-2 border-amber-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-2xs placeholder:text-slate-400 placeholder:italic resize-y whitespace-pre-wrap break-words leading-relaxed"
                                    title="BRTE / HM Remarks Case Study (Column X in Google Sheet) — Wrap Text"
                                  />
                                </td>

                                {/* EDITABLE DEPT REMARKS (COL Y) - WRAP TEXT */}
                                <td className="py-2 px-3 bg-emerald-50/40 border-l border-r border-emerald-200 whitespace-normal break-words align-top">
                                  <textarea
                                    rows={2}
                                    value={st.deptRemarks || ''}
                                    placeholder="Enter department remarks..."
                                    onChange={(e) => handleDeptRemarksChange(key, e.target.value)}
                                    onBlur={() => void flushPendingSyncs(false)}
                                    className="w-full min-w-[200px] max-w-sm text-xs font-semibold py-1.5 px-3 rounded-lg border-2 border-emerald-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs placeholder:text-slate-400 placeholder:italic resize-y whitespace-pre-wrap break-words leading-relaxed"
                                    title="Department / Counsellors Remarks (Column Y in Google Sheet) — Wrap Text"
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                );
              })()}

            </div>
            )
          )}

          {/* ======================================================== */}
          {/* 5. INDIVIDUAL DEPARTMENT SLICERS (HEALTH, LABOUR, DCPO, etc.) */}
          {/* ======================================================== */}
          {selectedSlicer !== 'Overview' && 
           selectedSlicer !== 'Division' && 
           selectedSlicer !== 'Line Department Overview' && 
           selectedSlicer !== 'Counselling Overview' && 
           selectedSlicer !== 'DCPO Counsellors' && 
           selectedSlicer !== 'ICTC Counsellors' && 
           selectedSlicer !== 'PAD Counsellors' && 
           selectedSlicer !== 'Revenue Department' && (
            !authenticatedDepts[selectedSlicer] ? (
              <DepartmentLoginForm
                key={selectedSlicer}
                departmentName={selectedSlicer}
                credentials={deptCredentials[selectedSlicer] || DEFAULT_DEPARTMENT_CREDENTIALS[selectedSlicer]}
                departmentMeta={DEPT_META[selectedSlicer]}
                onLoginSuccess={(userId) => handleDepartmentLoginSuccess(selectedSlicer, userId)}
                onCancel={() => setSelectedSlicer('Line Department Overview')}
              />
            ) : (
            <div className="space-y-6">
              
              {/* Authorized Department Session Banner */}
              <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl p-3 sm:px-5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1e3a5f] text-white flex items-center justify-center font-bold shadow-xs">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-black text-slate-900 uppercase tracking-wider block">
                      Authorized Department Session
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-800">
                      Logged in as: <span className="font-mono font-black">{deptCredentials[selectedSlicer]?.userId || 'official'}</span> • {selectedSlicer}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDepartmentLogout(selectedSlicer)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-white hover:bg-rose-50 text-rose-700 hover:text-rose-800 border border-rose-300 shadow-2xs transition-colors cursor-pointer"
                  title={`Lock ${selectedSlicer} and logout`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Lock / Logout</span>
                </button>
              </div>

              {/* Department Header Banner */}
              <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="bg-[#1e3a5f] text-white p-5 sm:p-6 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    {(() => {
                      const meta = DEPT_META[selectedSlicer] || DEPT_META['Overview'];
                      const IconComponent = meta.icon;
                      return (
                        <div className="w-12 h-12 rounded-2xl bg-white/10 text-white flex items-center justify-center shadow-md border border-white/20">
                          <IconComponent className="w-6 h-6 text-white" />
                        </div>
                      );
                    })()}
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                        {selectedSlicer} Dashboard
                      </h2>
                    </div>
                  </div>

                  {/* Export Students List in Excel, Word format */}
                  {(() => {
                    const currentDept = computedDepartments.find(d => d.name === selectedSlicer);
                    const deptStudents = currentDept?.students || [];

                    return (
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          onClick={() => exportStudentsToExcel(deptStudents, `${selectedSlicer}_Students_${selectedMonth}`)}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                          title="Download Excel format"
                        >
                          <FileSpreadsheet className="w-4 h-4" />
                          <span>Excel (.xlsx)</span>
                        </button>

                        <button
                          onClick={() => exportStudentsToWord(deptStudents, `${selectedSlicer}_Students_${selectedMonth}`)}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
                          title="Download Word format"
                        >
                          <FileText className="w-4 h-4" />
                          <span>Word (.doc)</span>
                        </button>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Incoming Case Transfer Requests Received Box (Column Q) */}
              {(() => {
                const incomingTransfers = allStudents.filter(
                  s => s.transferRequestDept &&
                       s.transferRequestDept.trim().toLowerCase() === selectedSlicer.toLowerCase() &&
                       s.lineDept.trim().toLowerCase() !== selectedSlicer.toLowerCase()
                );

                return (
                  <div className={`border-2 rounded-2xl p-4 sm:p-5 shadow-sm transition-all ${
                    incomingTransfers.length > 0 
                      ? 'bg-amber-50/80 border-amber-300' 
                      : 'bg-slate-100 border-slate-300'
                  }`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shadow-xs shrink-0 ${
                          incomingTransfers.length > 0 ? 'bg-amber-600 text-white' : 'bg-[#1e3a5f] text-white'
                        }`}>
                          <ArrowRightLeft className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-slate-900 uppercase tracking-wider">
                              Case Transfer Requests (Col Q)
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-black shadow-2xs ${
                              incomingTransfers.length > 0 
                                ? 'bg-amber-600 text-white' 
                                : 'bg-slate-200 text-slate-700 border border-slate-300'
                            }`}>
                              {incomingTransfers.length} {incomingTransfers.length === 1 ? 'Case' : 'Cases'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 font-bold mt-0.5">
                            {incomingTransfers.length > 0
                              ? `${incomingTransfers.length} student ${incomingTransfers.length === 1 ? 'case' : 'cases'} requested by other line departments to be transferred to ${selectedSlicer}`
                              : `No pending case transfer requests received from other departments`}
                          </p>
                        </div>
                      </div>

                      {incomingTransfers.length > 0 && (
                        <button
                          onClick={() => setDeptShowTransferMap(prev => ({ ...prev, [selectedSlicer]: !prev[selectedSlicer] }))}
                          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-black bg-white hover:bg-amber-100 text-amber-950 border border-amber-300 shadow-2xs transition-colors cursor-pointer"
                        >
                          <Inbox className="w-4 h-4" />
                          <span>{deptShowTransferMap[selectedSlicer] ? 'Hide Requests' : `View ${incomingTransfers.length} Incoming Cases`}</span>
                        </button>
                      )}
                    </div>

                    {incomingTransfers.length > 0 && deptShowTransferMap[selectedSlicer] && (
                      <div className="mt-4 overflow-x-auto rounded-xl border border-amber-300 bg-white shadow-2xs max-h-80 overflow-y-auto">
                        <table className="w-full text-left text-xs whitespace-nowrap">
                          <thead className="bg-amber-900 text-white font-bold sticky top-0 z-10">
                            <tr>
                              <th className="py-2.5 px-3">S.No</th>
                              <th className="py-2.5 px-3">Student Name</th>
                              <th className="py-2.5 px-3">EMIS ID</th>
                              <th className="py-2.5 px-3">Currently Assigned Dept</th>
                              <th className="py-2.5 px-3">Taluk</th>
                              <th className="py-2.5 px-3">Block</th>
                              <th className="py-2.5 px-3">School</th>
                              <th className="py-2.5 px-3">Dropout Reason</th>
                              <th className="py-2.5 px-3">Present Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-amber-100 text-slate-800">
                            {incomingTransfers.map((st, idx) => (
                              <tr key={`inc-${selectedSlicer}-${st.emisId || st.sNo}-${idx}`} className="hover:bg-amber-50/60 transition-colors">
                                <td className="py-2 px-3 font-bold text-slate-600">{idx + 1}</td>
                                <td className="py-2 px-3 font-black text-slate-900">{st.studentName}</td>
                                <td className="py-2 px-3 font-mono text-slate-700">{st.emisId || '-'}</td>
                                <td className="py-2 px-3">
                                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold border border-slate-300">
                                    {st.lineDept}
                                  </span>
                                </td>
                                <td className="py-2 px-3 font-bold text-slate-800">{st.taluk}</td>
                                <td className="py-2 px-3">{st.block}</td>
                                <td className="py-2 px-3 max-w-xs truncate">{st.school}</td>
                                <td className="py-2 px-3 max-w-xs truncate">{st.dropoutReason || '-'}</td>
                                <td className="py-2 px-3 font-bold">{st.status}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* 4 Summary Boxes: Uniform light grey boxes and #1e3a5f headings */}
              {(() => {
                const currentDept = computedDepartments.find(d => d.name === selectedSlicer);
                const deptStudents = currentDept?.students || [];
                const repCount = deptStudents.filter(s => s.isRepeater).length;
                const reEnrCount = deptStudents.filter(s => s.isReEnrolled).length;
                const counselCount = deptStudents.filter(s => s.isCounsellingNeeded).length;

                return (
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {/* Box 1: Potential Dropout */}
                    <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                      <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                        Potential Dropout
                      </div>
                      <div className="p-3.5 sm:p-4">
                        <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight">
                          {deptStudents.length}
                        </div>
                        <div className="text-xs sm:text-sm text-slate-700 mt-1.5 font-bold">
                          Assigned to {selectedSlicer}
                        </div>
                      </div>
                    </div>

                    {/* Box 2: Re-Enrolled */}
                    <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                      <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                        Re-Enrolled
                      </div>
                      <div className="p-3.5 sm:p-4">
                        <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight">
                          {reEnrCount}
                        </div>
                        <div className="text-xs sm:text-sm text-slate-700 mt-1.5 font-bold">
                          Re-enrolled in School
                        </div>
                      </div>
                    </div>

                    {/* Box 3: Repeaters */}
                    <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                      <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                        Repeaters
                      </div>
                      <div className="p-3.5 sm:p-4">
                        <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight">
                          {repCount}
                        </div>
                        <div className="text-[11px] font-bold text-emerald-800 mt-1">
                          Re-Enrolled in Repeaters: <span className="font-black font-mono">{deptStudents.filter(s => s.isRepeater && s.isReEnrolled).length}</span>
                        </div>
                        <div className="text-xs sm:text-sm text-slate-700 mt-1 font-bold">
                          Repeaters Caseload
                        </div>
                      </div>
                    </div>

                    {/* Box 4: Counselling Needed */}
                    <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
                      <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider">
                        Counselling Needed
                      </div>
                      <div className="p-3.5 sm:p-4">
                        <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight">
                          {counselCount}
                        </div>
                        <div className="text-xs sm:text-sm text-slate-700 mt-1.5 font-bold">
                          Guidance Required
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Student Directory with ALL Columns */}
              {(() => {
                const currentDept = computedDepartments.find(d => d.name === selectedSlicer);
                const deptStudents: StudentRecord[] = currentDept?.students || [];
                const filteredStudents = deptStudents.filter((s) => 
                  !deptSearch || 
                  s.studentName.toLowerCase().includes(deptSearch.toLowerCase()) ||
                  s.block.toLowerCase().includes(deptSearch.toLowerCase()) ||
                  s.school.toLowerCase().includes(deptSearch.toLowerCase()) ||
                  s.taluk.toLowerCase().includes(deptSearch.toLowerCase()) ||
                  (s.counsellingBy && s.counsellingBy.toLowerCase().includes(deptSearch.toLowerCase())) ||
                  (s.counsellorName && s.counsellorName.toLowerCase().includes(deptSearch.toLowerCase())) ||
                  (s.emisId && s.emisId.includes(deptSearch))
                );

                return (
                  <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden space-y-4">
                    <div className="bg-[#1e3a5f] text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                          <Users className="w-5 h-5 text-slate-200" />
                          <span>Assigned Student Records ({filteredStudents.length})</span>
                        </h3>
                      </div>

                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                        <input
                          type="text"
                          placeholder="Search student, block, EMIS..."
                          value={deptSearch}
                          onChange={(e) => setDeptSearch(e.target.value)}
                          className="text-xs sm:text-sm pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400 w-full sm:w-60 font-medium"
                        />
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 pt-0">
                      {/* Table with Frozen Student Name on Laptop and All Columns */}
                      <div className="overflow-x-auto rounded-xl border-2 border-slate-300 max-h-[32rem] overflow-y-auto bg-white">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                          <thead className="bg-[#1e3a5f] text-white font-black border-b-2 border-slate-400 sticky top-0 z-10">
                            <tr>
                              <th className="py-3 px-3.5 md:sticky md:left-0 md:z-30 bg-[#1e3a5f] w-12 text-center">S.No</th>
                              <th className="py-3 px-3.5 md:sticky md:left-12 md:z-30 bg-[#1e3a5f] md:shadow-[2px_0_5px_-2px_rgba(0,0,0,0.18)] min-w-44">
                                Student Name
                              </th>
                              <th className="py-3 px-3.5">EMIS ID</th>
                              <th className="py-3 px-3.5">Division</th>
                              <th className="py-3 px-3.5">Taluk</th>
                              <th className="py-3 px-3.5">Block</th>
                              <th className="py-3 px-3.5">School</th>
                              <th className="py-3 px-3.5">Category</th>
                              <th className="py-3 px-3.5">Gender</th>
                              <th className="py-3 px-3.5">Class</th>
                              <th className="py-3 px-3.5">Absent Days</th>
                              <th className="py-3 px-3.5">Address</th>
                              <th className="py-3 px-3.5">Contact No</th>
                              <th className="py-3 px-3.5">Repeater</th>
                              <th className="py-3 px-3.5 min-w-32 bg-rose-900 text-white font-black border-l border-r border-rose-800">
                                Counselling
                              </th>
                              <th className="py-3 px-3.5 min-w-44 bg-blue-900 text-white font-black border-l border-r border-blue-800">
                                Counselling By
                              </th>
                              <th className="py-3 px-3.5 min-w-44 bg-indigo-900 text-white font-black border-l border-r border-indigo-800">
                                Counsellor Name
                              </th>
                              <th className="py-3 px-3.5 min-w-36 bg-violet-900 text-white font-black border-l border-r border-violet-800">
                                Counselling Date
                              </th>
                              <th className="py-3 px-3.5 min-w-44 bg-teal-900 text-white font-black border-l border-r border-teal-800">
                                Transfer Request
                              </th>
                              <th className="py-3 px-3.5 min-w-56 bg-sky-900 text-white font-black border-l border-r border-sky-800">
                                Dropout Reason
                              </th>
                              <th className="py-3 px-3.5 min-w-48 bg-amber-900 text-white font-black border-l border-r border-amber-800">
                                Present Status
                              </th>
                              <th className="py-3 px-3.5 min-w-56 bg-amber-900 text-white font-black border-l border-r border-amber-800 whitespace-normal text-center">
                                BRTE / HM Remarks (Case Study)
                              </th>
                              <th className="py-3 px-3.5 min-w-56 bg-emerald-900 text-white font-black border-l border-r border-emerald-800 whitespace-normal text-center">
                                Dept / Counsellors Remarks
                              </th>
                            </tr>
                          </thead>
                        <tbody className="divide-y divide-slate-200 font-medium text-slate-800">
                          {filteredStudents.map((st, idx) => {
                            const key = st.emisId || String(st.sNo);
                            const counsellingVal = (st.counsellingRequired === 'Yes' || st.isCounsellingNeeded) ? 'Yes' : 'No';
                            return (
                              <tr key={`st-${key}-${idx}`} className="hover:bg-slate-50 transition-colors group">
                                <td className="py-2.5 px-3.5 font-bold text-slate-600 md:sticky md:left-0 md:z-20 bg-white group-hover:bg-slate-50 text-center">
                                  {st.sNo}
                                </td>
                                <td className="py-2.5 px-3.5 font-black text-slate-900 md:sticky md:left-12 md:z-20 bg-white group-hover:bg-slate-50 md:shadow-[2px_0_5px_-2px_rgba(0,0,0,0.12)]">
                                  {st.studentName}
                                </td>
                                <td className="py-2.5 px-3.5 text-slate-700 font-bold">{st.emisId || '-'}</td>
                                <td className="py-2.5 px-3.5 text-slate-700">{st.division}</td>
                                <td className="py-2.5 px-3.5 font-bold text-slate-800">{st.taluk}</td>
                                <td className="py-2.5 px-3.5 font-bold text-slate-800">{st.block}</td>
                                <td className="py-2.5 px-3.5 text-slate-700 max-w-xs truncate">{st.school}</td>
                                <td className="py-2.5 px-3.5 text-slate-600">{st.category}</td>
                                <td className="py-2.5 px-3.5 text-slate-700">{st.gender}</td>
                                <td className="py-2.5 px-3.5 text-slate-800 font-bold">
                                  Std {st.std} {st.sec ? `(${st.sec})` : ''}
                                </td>
                                <td className="py-2.5 px-3.5 text-slate-800 font-bold font-mono text-center">
                                  {st.absentDays || '-'}
                                </td>
                                <td className="py-2.5 px-3.5 text-slate-600 max-w-xs truncate">{st.address || '-'}</td>
                                <td className="py-2.5 px-3.5 text-slate-800 font-bold">{st.contactNo || '-'}</td>
                                <td className="py-2.5 px-3.5">
                                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                    st.isRepeater
                                      ? 'bg-purple-100 text-purple-900 border border-purple-300'
                                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                                  }`}>
                                    {st.repeaterStatus}
                                  </span>
                                </td>

                                {/* EDITABLE COUNSELLING DROPDOWN FOR OFFICIALS (YES / NO) */}
                                <td className="py-2 px-3 bg-rose-50/50 border-l border-r border-rose-200">
                                  <select
                                    value={counsellingVal}
                                    onChange={(e) => handleCounsellingChange(key, e.target.value)}
                                    className={`w-full min-w-[85px] text-sm font-bold py-1.5 px-2.5 rounded-lg border-2 shadow-2xs cursor-pointer ${
                                      counsellingVal === 'Yes'
                                        ? 'border-rose-400 bg-rose-50 text-rose-950 focus:ring-2 focus:ring-rose-500'
                                        : 'border-slate-300 bg-white text-slate-800 focus:ring-2 focus:ring-slate-400'
                                    }`}
                                    title="Edit Counselling Needed (Yes/No)"
                                  >
                                    <option value="Yes">Yes</option>
                                    <option value="No">No</option>
                                  </select>
                                </td>

                                {/* EDITABLE COUNSELLING BY (COLUMN T) DROPDOWN */}
                                <td className="py-2 px-3 bg-blue-50/50 border-l border-r border-blue-200">
                                  <select
                                    value={st.counsellingBy || ''}
                                    onChange={(e) => handleCounsellingByChange(key, e.target.value)}
                                    className="w-full min-w-[170px] text-xs font-bold py-1.5 px-2.5 rounded-lg border-2 border-blue-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs cursor-pointer"
                                    title="Counselling By (Sourced from Tracker Sheet Column T)"
                                  >
                                    <option value="">Not Assigned</option>
                                    {dynamicCounsellingByOptions.map((opt) => (
                                      <option key={opt} value={opt}>
                                        {opt}
                                      </option>
                                    ))}
                                    {st.counsellingBy && !dynamicCounsellingByOptions.includes(st.counsellingBy) && (
                                      <option value={st.counsellingBy}>{st.counsellingBy}</option>
                                    )}
                                  </select>
                                </td>

                                {/* EDITABLE COUNSELLOR NAME (COLUMN U) */}
                                <td className="py-2 px-3 bg-indigo-50/50 border-l border-r border-indigo-200">
                                  <input
                                    type="text"
                                    value={st.counsellorName || ''}
                                    placeholder="Counsellor name..."
                                    onChange={(e) => handleCounsellorNameChange(key, e.target.value)}
                                    onBlur={() => void flushPendingSyncs(false)}
                                    className="w-full min-w-[150px] text-xs font-bold py-1 px-2 rounded-lg border-2 border-indigo-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs placeholder:text-slate-400 placeholder:italic"
                                    title="Counsellor Name (Column U in Google Sheet)"
                                  />
                                </td>

                                {/* EDITABLE COUNSELLING DATE (COLUMN V) */}
                                <td className="py-2 px-3 bg-violet-50/50 border-l border-r border-violet-200">
                                  <input
                                    type="text"
                                    value={st.counsellingDate || ''}
                                    placeholder="Date..."
                                    onChange={(e) => handleCounsellingDateChange(key, e.target.value)}
                                    onBlur={() => void flushPendingSyncs(false)}
                                    className="w-full min-w-[120px] text-xs font-bold py-1 px-2 rounded-lg border-2 border-violet-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 shadow-2xs placeholder:text-slate-400 placeholder:italic"
                                    title="Counselling Given Date (Column V in Google Sheet)"
                                  />
                                </td>

                                {/* EDITABLE TRANSFER REQUEST DEPARTMENT (COLUMN R) */}
                                <td className="py-2 px-3 bg-teal-50/50 border-l border-r border-teal-200">
                                  <select
                                    value={st.transferRequestDept || ''}
                                    onChange={(e) => handleTransferDeptChange(key, e.target.value)}
                                    className="w-full min-w-[150px] text-xs font-bold py-1 px-2 rounded-lg border-2 border-teal-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-2xs cursor-pointer"
                                    title="Request to Transfer Case to another Department"
                                  >
                                    <option value="">No Transfer</option>
                                    {deptList.map(d => (
                                      <option key={d} value={d}>Transfer to {d}</option>
                                    ))}
                                  </select>
                                </td>

                                {/* EDITABLE DROPOUT REASON FOR OFFICIALS */}
                                <td className="py-2 px-3 bg-sky-50/40 border-l border-r border-sky-200">
                                  <input
                                    type="text"
                                    value={st.dropoutReason || ''}
                                    placeholder="Enter dropout reason..."
                                    onChange={(e) => handleDropoutReasonChange(key, e.target.value)}
                                    onBlur={() => void flushPendingSyncs(false)}
                                    className="w-full min-w-[200px] text-sm py-1.5 px-3 rounded-lg border-2 border-sky-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs font-medium placeholder:text-slate-400 placeholder:italic"
                                    title="Edit Dropout Reason"
                                  />
                                </td>

                                {/* EDITABLE PRESENT STATUS DROPDOWN FOR OFFICIALS */}
                                <td className="py-2 px-3 bg-amber-50/50 border-l border-r border-amber-200">
                                  <select
                                    value={st.status}
                                    onChange={(e) => handleStatusChange(key, e.target.value)}
                                    className="w-full text-sm font-bold py-1.5 px-2.5 rounded-lg border-2 border-amber-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-2xs cursor-pointer"
                                  >
                                    {PRESENT_STATUS_OPTIONS.map((opt) => (
                                      <option key={opt} value={opt}>
                                        {opt}
                                      </option>
                                    ))}
                                    {!PRESENT_STATUS_OPTIONS.includes(st.status) && (
                                      <option value={st.status}>{st.status}</option>
                                    )}
                                  </select>
                                </td>

                                {/* EDITABLE BRTE / HM REMARKS (COL X) - WRAP TEXT */}
                                <td className="py-2 px-3 bg-amber-50/50 border-l border-r border-amber-200 whitespace-normal break-words align-top">
                                  <textarea
                                    rows={2}
                                    value={st.brteRemarks || ''}
                                    placeholder="BRTE / HM Case Study..."
                                    onChange={(e) => handleBrteRemarksChange(key, e.target.value)}
                                    onBlur={() => void flushPendingSyncs(false)}
                                    className="w-full min-w-[200px] max-w-sm text-xs font-semibold py-1.5 px-3 rounded-lg border-2 border-amber-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-2xs placeholder:text-slate-400 placeholder:italic resize-y whitespace-pre-wrap break-words leading-relaxed"
                                    title="BRTE / HM Remarks Case Study (Column X in Google Sheet) — Wrap Text"
                                  />
                                </td>

                                {/* EDITABLE DEPT REMARKS (COL Y) - WRAP TEXT */}
                                <td className="py-2 px-3 bg-emerald-50/40 border-l border-r border-emerald-200 whitespace-normal break-words align-top">
                                  <textarea
                                    rows={2}
                                    value={st.deptRemarks || ''}
                                    placeholder="Enter department remarks..."
                                    onChange={(e) => handleDeptRemarksChange(key, e.target.value)}
                                    onBlur={() => void flushPendingSyncs(false)}
                                    className="w-full min-w-[200px] max-w-sm text-xs font-semibold py-1.5 px-3 rounded-lg border-2 border-emerald-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs placeholder:text-slate-400 placeholder:italic resize-y whitespace-pre-wrap break-words leading-relaxed"
                                    title="Department / Counsellors Remarks (Column Y in Google Sheet) — Wrap Text"
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                );
              })()}

            </div>
            )
          )}

        </main>
      </div>

      {/* Footer */}
      <footer className="border-t-2 border-slate-300 bg-white/95 py-4 px-4 text-center text-sm text-slate-700 font-bold mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TamilNaduLogo className="w-6 h-6" size={24} />
            <span>Thoothukudi District - Potential Dropout Dashboard</span>
          </div>
          <div className="text-xs sm:text-sm text-slate-600 font-medium">
            Sourced directly from Google Sheets • Last synchronized: {data?.lastFetched ? new Date(data.lastFetched).toLocaleTimeString() : 'Just now'}
          </div>
        </div>
      </footer>
    </div>
  );
}
