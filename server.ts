import express from 'express';
import http from 'http';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { SPREADSHEET_ID, MONTH_TABS, DEPARTMENT_TABS, processSheetCSV, fetchLiveCredentials, fetchLiveMonthTabs, fetchAndMergeDepartmentTabs, DEFAULT_DEPARTMENT_CREDENTIALS } from './src/sheetData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

interface CacheEntry {
  data: any;
  timestamp: number;
}
const cacheStore: Record<string, CacheEntry> = {};
const CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes cache

let cachedCredentials: any = null;
let credentialsTimestamp = 0;

let cachedMonthTabs: Record<string, string> = { ...MONTH_TABS };
let cachedDepartmentTabs: Record<string, string> = { ...DEPARTMENT_TABS };
let cachedAvailableMonths: string[] = ['Oct 2026', 'Nov 2026'];
let monthTabsTimestamp = 0;

async function getOrFetchMonthTabs() {
  if (Date.now() - monthTabsTimestamp < CACHE_TTL_MS) {
    return { tabs: cachedMonthTabs, availableMonths: cachedAvailableMonths, departmentTabs: cachedDepartmentTabs };
  }
  try {
    const live = await fetchLiveMonthTabs();
    cachedMonthTabs = { ...MONTH_TABS, ...live.tabs };
    cachedDepartmentTabs = { ...DEPARTMENT_TABS, ...(live.departmentTabs || {}) };
    cachedAvailableMonths = live.availableMonths;
    monthTabsTimestamp = Date.now();
    return { tabs: cachedMonthTabs, availableMonths: cachedAvailableMonths, departmentTabs: cachedDepartmentTabs };
  } catch {
    return { tabs: cachedMonthTabs, availableMonths: cachedAvailableMonths, departmentTabs: cachedDepartmentTabs };
  }
}

async function getOrFetchCredentials() {
  if (cachedCredentials && Date.now() - credentialsTimestamp < CACHE_TTL_MS) {
    return cachedCredentials;
  }
  try {
    const creds = await fetchLiveCredentials();
    cachedCredentials = creds;
    credentialsTimestamp = Date.now();
    return creds;
  } catch (err) {
    return cachedCredentials || DEFAULT_DEPARTMENT_CREDENTIALS;
  }
}

async function fetchSpreadsheetData(month = 'Nov 2026', forceRefresh = false) {
  // Normalize month name
  let normalizedMonth = month;
  if (/sep/i.test(month)) normalizedMonth = 'Sep 2026';
  else if (/oct/i.test(month)) normalizedMonth = 'Oct 2026';
  else if (/nov/i.test(month)) normalizedMonth = 'Nov 2026';
  else if (/dec/i.test(month)) normalizedMonth = 'Dec 2026';
  else if (/jan/i.test(month)) normalizedMonth = 'Jan 2027';

  const cacheKey = normalizedMonth;

  if (forceRefresh) {
    delete cacheStore[cacheKey];
    monthTabsTimestamp = 0;
    credentialsTimestamp = 0;
  }

  if (!forceRefresh && cacheStore[cacheKey] && Date.now() - cacheStore[cacheKey].timestamp < CACHE_TTL_MS) {
    return { data: cacheStore[cacheKey].data, cached: true, timestamp: cacheStore[cacheKey].timestamp };
  }

  const { tabs, availableMonths, departmentTabs } = await getOrFetchMonthTabs();
  const targetGid = tabs[normalizedMonth] || tabs[month] || MONTH_TABS[normalizedMonth];

  if (!targetGid) {
    // Tab doesn't exist in sheet yet, return empty payload for that month
    const creds = await getOrFetchCredentials();
    const emptyPayload = processSheetCSV('"S.No","Division Name","Taluk Name","Block Name","School Name","Student Name","Category","EMIS_ID","Gender","Std","Sec","Absent Days","Address ","Contact No","Repeater or Not","Dropout Reason","Counselling Required","Line Department","Present Status","BRTE / HM REMARKS ( CASE STUDY)"\n', normalizedMonth);
    emptyPayload.availableMonths = availableMonths;
    emptyPayload.credentials = creds;

    cacheStore[cacheKey] = {
      data: emptyPayload,
      timestamp: Date.now(),
    };
    return { data: emptyPayload, cached: false, timestamp: Date.now() };
  }

  try {
    const ts = Date.now();
    const fetchMonthCsv = async () => {
      const exportRes = await fetch(
        `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${targetGid}&_ts=${ts}`,
        { headers: { 'User-Agent': 'Thoothukudi-Dropout-Dashboard/2.0' }, cache: 'no-store' }
      );
      if (exportRes.ok) return exportRes;
      return fetch(
        `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&gid=${targetGid}&_ts=${ts}`,
        { headers: { 'User-Agent': 'Thoothukudi-Dropout-Dashboard/2.0' }, cache: 'no-store' }
      );
    };
    const [sheetRes, creds] = await Promise.all([
      fetchMonthCsv(),
      getOrFetchCredentials(),
    ]);

    if (!sheetRes.ok) {
      throw new Error(`Failed to fetch Google Sheet data for sheet "${normalizedMonth}" (Status ${sheetRes.status})`);
    }

    const csvText = await sheetRes.text();
    const payload = await fetchAndMergeDepartmentTabs(
      processSheetCSV(csvText, normalizedMonth),
      departmentTabs
    );
    payload.availableMonths = availableMonths;
    payload.credentials = creds;

    cacheStore[cacheKey] = {
      data: payload,
      timestamp: Date.now(),
    };

    return { data: payload, cached: false, timestamp: cacheStore[cacheKey].timestamp };
  } catch (err: any) {
    console.error('Error in fetchSpreadsheetData:', err);
    throw err;
  }
}

app.get('/api/data', async (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  try {
    const month = (req.query.month as string) || 'Nov 2026';
    const forceRefresh = req.query.refresh === 'true';
    const result = await fetchSpreadsheetData(month, forceRefresh);
    res.json(result);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/refresh', async (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  try {
    const month = (req.query.month as string) || 'Nov 2026';
    const result = await fetchSpreadsheetData(month, true);
    res.json(result);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/credentials', async (_req, res) => {
  try {
    const creds = await getOrFetchCredentials();
    res.json({ credentials: creds });
  } catch (e: any) {
    res.json({ credentials: DEFAULT_DEPARTMENT_CREDENTIALS });
  }
});

const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycby-qstAqLahLZR1KxfykIZ1Fk-BXKeOMxptgGfMElu2d8MJFWse_zhm-4t_xkseewKn9A/exec';

function normalizeAppsScriptUrl(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://script.google.com/macros/s/${trimmed}/exec`;
}

app.get('/api/sheet-sync', async (req, res) => {
  const webhookUrl = normalizeAppsScriptUrl(
    (req.query.webhookUrl as string) ||
    process.env.GOOGLE_APPS_SCRIPT_URL ||
    process.env.VITE_APPS_SCRIPT_URL ||
    DEFAULT_APPS_SCRIPT_URL
  );

  const envUrlExists = Boolean(
    process.env.GOOGLE_APPS_SCRIPT_URL ||
    process.env.VITE_APPS_SCRIPT_URL ||
    DEFAULT_APPS_SCRIPT_URL
  );

  if (!webhookUrl) {
    return res.json({
      configured: false,
      hasEnvUrl: envUrlExists,
    });
  }

  try {
    const testRes = await fetch(webhookUrl, { method: 'GET', redirect: 'follow' });
    const text = await testRes.text();
    let parsed: any = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      return res.status(502).json({
        ok: false,
        hasEnvUrl: envUrlExists,
        error: 'Apps Script did not return valid JSON. Make sure "Who has access" is set to "Anyone" and use the /exec Web App URL.',
        rawPreview: text.slice(0, 200),
      });
    }
    return res.json({ configured: true, hasEnvUrl: envUrlExists, ...parsed });
  } catch (err: any) {
    return res.status(502).json({ ok: false, hasEnvUrl: envUrlExists, error: err?.message || 'Failed to connect to Apps Script' });
  }
});

app.post('/api/sheet-sync', async (req, res) => {
  const webhookUrl = normalizeAppsScriptUrl(
    (req.body?.webhookUrl as string) ||
    process.env.GOOGLE_APPS_SCRIPT_URL ||
    process.env.VITE_APPS_SCRIPT_URL ||
    DEFAULT_APPS_SCRIPT_URL
  );

  if (!webhookUrl) {
    return res.status(400).json({
      success: false,
      configured: false,
      error: 'Google Apps Script Web App URL is not configured.',
    });
  }

  try {
    const { webhookUrl: _ignored, ...payload } = req.body || {};
    const scriptRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });

    const text = await scriptRes.text();
    let parsed: any = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      return res.status(502).json({
        success: false,
        error: 'Apps Script returned non-JSON response. Verify deployment access is "Anyone".',
        rawPreview: text.slice(0, 200),
      });
    }

    // Clear in-memory server cache for updated month(s) so next fetch pulls fresh sheet data
    if (parsed?.success) {
      const month = payload.month as string | undefined;
      if (month) {
        let normalizedMonth = month;
        if (/sep/i.test(month)) normalizedMonth = 'Sep 2026';
        else if (/oct/i.test(month)) normalizedMonth = 'Oct 2026';
        else if (/nov/i.test(month)) normalizedMonth = 'Nov 2026';
        else if (/dec/i.test(month)) normalizedMonth = 'Dec 2026';
        else if (/jan/i.test(month)) normalizedMonth = 'Jan 2027';
        delete cacheStore[normalizedMonth];
        delete cacheStore[month];
      } else {
        Object.keys(cacheStore).forEach((k) => delete cacheStore[k]);
      }
    }

    return res.json(parsed);
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err?.message || 'Failed to sync update to Google Sheet',
    });
  }
});



async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const httpServer = http.createServer(app);

  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer();
