/**
 * Google Apps Script Web App for Two-Way Sync
 * Thoothukudi District - Potential Dropout Dashboard
 * Target Spreadsheet ID: 1QaxFBlOUpkGU2ZraBCcUooFmgXVV4vVuN4WdionZUKk
 *
 * Respective Department / Counsellor Sheet Tabs Supported (ONLY these 10 sheets):
 *   - Health Dept
 *   - Fisheries Dept
 *   - Labour Dept
 *   - Social Welfare Dept
 *   - DCPO
 *   - Revenue Dept
 *   - DDRO
 *   - DSE
 *   - ICTC Counsellors
 *   - PAD
 *
 * Rules:
 *   1. Master fetch tabs (Oct 2026, Nov 2026, etc.) are READ-ONLY and are NEVER modified.
 *   2. Every edit is saved exclusively into its respective Department / Counsellor sheet tab above.
 *   3. Row 1 of each section mentions the respective month (e.g., "Oct 2026").
 *   4. First time data is filled for a month in a department sheet:
 *      Writes the Month in Row 1, the filling department's headings in Row 2, then the student's filled row in Row 3.
 *   5. Next times (once that month's headings already exist):
 *      Does NOT re-add headings; writes/updates ONLY the filled student data.
 *
 * DEPLOYMENT STEPS:
 *   1. Open Google Sheet -> Extensions -> Apps Script
 *   2. Paste this entire Code.gs script and click Save (Ctrl+S).
 *   3. Click Deploy -> Manage deployments -> Edit (pencil icon) -> Version: New version -> Deploy.
 *      (Or Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone).
 */

var SPREADSHEET_ID = '1QaxFBlOUpkGU2ZraBCcUooFmgXVV4vVuN4WdionZUKk';

var MASTER_ATON_HEADERS = [
  'S.No',
  'Division Name',
  'Taluk Name',
  'Block Name',
  'School Name',
  'Student Name',
  'Category',
  'EMIS_ID',
  'Gender',
  'Std',
  'Sec',
  'Absent Days',
  'Address',
  'Contact No'
];

var ALLOWED_DEPT_TABS = {
  'health dept': 'Health Dept',
  'health department': 'Health Dept',
  'fisheries dept': 'Fisheries Dept',
  'fisheries department': 'Fisheries Dept',
  'labour dept': 'Labour Dept',
  'labour department': 'Labour Dept',
  'social welfare dept': 'Social Welfare Dept',
  'social welfare': 'Social Welfare Dept',
  'social welfare department': 'Social Welfare Dept',
  'dcpo': 'DCPO',
  'district child protection': 'DCPO',
  'revenue dept': 'Revenue Dept',
  'revenue department': 'Revenue Dept',
  'ddro': 'DDRO',
  'dse': 'DSE',
  'ictc counsellors': 'ICTC Counsellors',
  'ictc': 'ICTC Counsellors',
  'pad': 'PAD',
  'pad counsellors': 'PAD'
};

var DEPT_TAB_SPECS = {
  'Health Dept': ['Re-admitted', 'Health issue/ Diagnosis', 'Present Health', 'Whether Acute / Chronic', 'Fit for school', 'Transfer to other dept', 'Reason for Transfer', 'Counselling needed', 'Action taken / Remarks'],
  'Fisheries Dept': ['Readmitted', 'Involved in fishing', 'Action taken / Remarks', 'Counselling needed', 'Transfer to other dept', 'Reason for Transfer'],
  'Labour Dept': ['Readmitted', 'Involved in labour or employment', 'Where employed', 'Action taken / Remarks', 'Counselling needed', 'Transfer to other dept', 'Reason for Transfer'],
  'Social Welfare Dept': ['Re-admitted', 'Dropout Reason', 'Action taken / Remarks', 'Transfer to other dept', 'Reason for Transfer', 'Counselling needed'],
  'DCPO': ['Re-admitted', 'Dropout Reason', 'Counsellor Name', 'Date of Counselling', 'Action taken / Remarks', 'Transfer to other dept', 'Reason for Transfer'],
  'Revenue Dept': ['Re-admitted', 'Dropout Reason', 'Action taken / Remarks', 'Counselling', 'Transfer to other dept', 'Reason for Transfer'],
  'DDRO': ['Re-admitted', 'Dropout Reason', 'Type of Counselling', 'Action taken / Remarks', 'Counselling needed', 'Transfer to other dept', 'Reason for Transfer'],
  'DSE': ['Re-admitted', 'Action taken / Remarks', 'Counselling needed', 'Transfer to other dept', 'Reason for Transfer'],
  'ICTC Counsellors': ['Re-admitted', 'Dropout Reason', 'Counsellor Name', 'Date of Counselling', 'Action taken / Remarks', 'Transfer to other dept', 'Reason for Transfer'],
  'PAD': ['Re-admitted', 'Dropout Reason', 'Counsellor Name', 'Date of Counselling', 'Action taken / Remarks']
};

var LEGACY_FIELD_TO_HEADER = {
  status: 'Re-admitted',
  dropoutReason: 'Dropout Reason',
  transferRequestDept: 'Transfer to other dept',
  transferReason: 'Reason for Transfer',
  counsellingRequired: 'Counselling needed',
  counsellorName: 'Counsellor Name',
  counsellingDate: 'Date of Counselling',
  deptRemarks: 'Action taken / Remarks',
  brteRemarks: 'Action taken / Remarks'
};

function doGet(e) {
  try {
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var sheets = ss.getSheets().map(function (s) {
      return { name: s.getName(), gid: s.getSheetId(), rows: s.getLastRow() };
    });

    return jsonResponse({
      ok: true,
      status: 'connected',
      spreadsheetId: SPREADSHEET_ID,
      spreadsheetName: ss.getName(),
      sheets: sheets,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err)
    });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    var rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var payload = JSON.parse(rawBody);

    var updates = Array.isArray(payload.updates) ? payload.updates : [payload];
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var results = [];

    for (var u = 0; u < updates.length; u++) {
      var item = updates[u];
      var res = applySingleUpdate(ss, item);
      results.push(res);
    }

    SpreadsheetApp.flush();

    var allSucceeded = results.every(function (r) { return r.success; });
    return jsonResponse({
      success: allSucceeded,
      updatedCount: results.filter(function (r) { return r.success; }).length,
      results: results,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    return jsonResponse({
      success: false,
      error: err && err.message ? err.message : String(err)
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (ignore) {}
  }
}

function resolveCanonicalDeptTab(tabOrDeptName) {
  var key = String(tabOrDeptName || '').trim().toLowerCase();
  return ALLOWED_DEPT_TABS[key] || '';
}

function applySingleUpdate(ss, item) {
  // Strictly write ONLY to the 10 department / counsellor tabs.
  // Never write to Oct 2026 / Nov 2026 or any fetch month sheet.
  var deptTabResult = applyDepartmentTabUpdate(ss, item);
  if (deptTabResult && deptTabResult.success) {
    return {
      success: true,
      sheet: deptTabResult.sheet,
      month: deptTabResult.month,
      row: deptTabResult.row,
      column: deptTabResult.column,
      headersInitialized: deptTabResult.headersInitialized,
      emisId: normalizeId(item.emisId),
      studentName: item.studentName || ''
    };
  }

  return {
    success: false,
    error: (deptTabResult && deptTabResult.error) || ('Unable to update department sheet for "' + (item.departmentTab || item.department || '') + '"')
  };
}

function applyDepartmentTabUpdate(ss, item) {
  var rawTab = String(item.departmentTab || item.department || '').trim();
  var canonicalTabName = resolveCanonicalDeptTab(rawTab);
  if (!canonicalTabName) {
    return { success: false, error: 'Unknown department sheet tab: ' + rawTab };
  }

  var deptSheet = findExactOrCloseSheet(ss, canonicalTabName);
  if (!deptSheet) {
    deptSheet = ss.insertSheet(canonicalTabName);
  }

  var monthDisplay = normalizeMonthDisplay(item.month);
  var monthToken = extractMonthToken(monthDisplay);

  var specFields = DEPT_TAB_SPECS[canonicalTabName] || [];
  var fillingDeptHeaders = Array.isArray(item.departmentHeaders) && item.departmentHeaders.length > 0
    ? item.departmentHeaders.slice()
    : MASTER_ATON_HEADERS.concat(specFields);

  var targetHeader = String(item.deptHeader || '').trim();
  if (!targetHeader && item.field && LEGACY_FIELD_TO_HEADER[item.field]) {
    targetHeader = LEGACY_FIELD_TO_HEADER[item.field];
  }
  if (!targetHeader) {
    return { success: false, error: 'Missing deptHeader for ' + canonicalTabName };
  }

  var rawVal = item.deptValue !== undefined ? item.deptValue : item.value;
  var valStr = rawVal === null || rawVal === undefined ? '' : String(rawVal);

  var lastRow = deptSheet.getLastRow();
  var lastCol = deptSheet.getLastColumn();
  var headersInitializedNow = false;

  // Read existing sheet grid
  var allValues = (lastRow >= 1 && lastCol >= 1)
    ? deptSheet.getRange(1, 1, lastRow, Math.max(lastCol, 1)).getValues()
    : [];

  var hasAnyContent = hasNonEmptyRow(allValues);

  // If existing sheet put headings directly in Row 1 without a month row above it,
  // insert Row 1 for the respective month so Row 1 always mentions the month.
  if (hasAnyContent && isHeaderRowValues(allValues[0])) {
    deptSheet.insertRowBefore(1);
    styleMonthBannerRow(deptSheet, 1, monthDisplay, Math.max(lastCol, fillingDeptHeaders.length));
    try {
      deptSheet.setFrozenRows(2);
    } catch (ignore) {}
    lastRow = deptSheet.getLastRow();
    lastCol = deptSheet.getLastColumn();
    allValues = deptSheet.getRange(1, 1, lastRow, Math.max(lastCol, 1)).getValues();
  }

  var targetSec = null;

  if (!hasAnyContent) {
    // FIRST TIME (empty sheet):
    // Row 1 = respective month ("Oct 2026")
    // Row 2 = headings from the filling department
    styleMonthBannerRow(deptSheet, 1, monthDisplay, fillingDeptHeaders.length);
    var firstHeaderRange = deptSheet.getRange(2, 1, 1, fillingDeptHeaders.length);
    firstHeaderRange.setValues([fillingDeptHeaders]).setFontWeight('bold');
    applyWrapText(firstHeaderRange);
    try {
      deptSheet.setFrozenRows(2);
    } catch (ignore) {}
    headersInitializedNow = true;
    targetSec = {
      monthToken: monthToken,
      monthRow: 1,
      headerRow: 2,
      headers: fillingDeptHeaders.slice(),
      lastDataRow: 2
    };
  } else {
    // Parse existing month sections inside this department sheet
    var sections = [];
    var activeSec = null;
    var maxNonEmptyRow = 0;

    for (var r = 0; r < allValues.length; r++) {
      var rowVals = allValues[r];
      var rowNum = r + 1;
      var nonEmpty = getNonEmptyCells(rowVals);
      if (nonEmpty.length === 0) continue;
      maxNonEmptyRow = rowNum;

      if (isHeaderRowValues(rowVals)) {
        if (!activeSec || activeSec.headerRow !== -1) {
          activeSec = {
            monthToken: activeSec ? activeSec.monthToken : monthToken,
            monthRow: -1,
            headerRow: rowNum,
            headers: rowVals.slice(),
            lastDataRow: rowNum
          };
          sections.push(activeSec);
        } else {
          activeSec.headerRow = rowNum;
          activeSec.headers = rowVals.slice();
          activeSec.lastDataRow = rowNum;
        }
        continue;
      }

      var detectedToken = nonEmpty.length <= 2 ? extractMonthToken(nonEmpty[0]) : '';
      if (detectedToken) {
        activeSec = {
          monthToken: detectedToken,
          monthRow: rowNum,
          headerRow: -1,
          headers: [],
          lastDataRow: rowNum
        };
        sections.push(activeSec);
        continue;
      }

      if (activeSec && activeSec.headerRow !== -1) {
        activeSec.lastDataRow = rowNum;
      }
    }

    // Match section by month token
    for (var s = 0; s < sections.length; s++) {
      if (!monthToken || sections[s].monthToken === monthToken) {
        targetSec = sections[s];
        break;
      }
    }

    if (targetSec && targetSec.headerRow === -1) {
      // Month row already existed (e.g. Row 1 = "Oct 2026") but headings were not yet written
      var hdrRow = targetSec.monthRow + 1;
      if (targetSec.monthRow < deptSheet.getLastRow()) {
        deptSheet.insertRowAfter(targetSec.monthRow);
      }
      var secHdrRange = deptSheet.getRange(hdrRow, 1, 1, fillingDeptHeaders.length);
      secHdrRange.setValues([fillingDeptHeaders]).setFontWeight('bold');
      applyWrapText(secHdrRange);
      if (targetSec.monthRow === 1) {
        try {
          deptSheet.setFrozenRows(2);
        } catch (ignore) {}
      }
      headersInitializedNow = true;
      targetSec.headerRow = hdrRow;
      targetSec.headers = fillingDeptHeaders.slice();
      targetSec.lastDataRow = hdrRow;
    } else if (!targetSec) {
      // New month section (first time filling this month in an already-populated sheet)
      var startRow = maxNonEmptyRow > 0 ? maxNonEmptyRow + 2 : 1;
      styleMonthBannerRow(deptSheet, startRow, monthDisplay, fillingDeptHeaders.length);
      var newSecHdrRange = deptSheet.getRange(startRow + 1, 1, 1, fillingDeptHeaders.length);
      newSecHdrRange.setValues([fillingDeptHeaders]).setFontWeight('bold');
      applyWrapText(newSecHdrRange);
      if (startRow === 1) {
        try {
          deptSheet.setFrozenRows(2);
        } catch (ignore) {}
      }
      headersInitializedNow = true;
      targetSec = {
        monthToken: monthToken,
        monthRow: startRow,
        headerRow: startRow + 1,
        headers: fillingDeptHeaders.slice(),
        lastDataRow: startRow + 1
      };
    }
  }

  // Ensure target header column exists inside this section's heading row
  var headerValues = targetSec.headers;
  var targetHeaderLower = targetHeader.toLowerCase();
  var targetColIdx = findExactColumnIndex(headerValues, [targetHeader], -1);
  if (targetColIdx === -1) {
    var legacyAliases = null;
    if (targetHeaderLower === 'counselling needed') {
      legacyAliases = ['Counselling', 'Counselling Required'];
    } else if (targetHeaderLower === 'counselling') {
      legacyAliases = ['Counsellor'];
    } else if (targetHeaderLower === 'health issue/ diagnosis') {
      legacyAliases = ['Problem Identification', 'Health issue / Diagnosis'];
    } else if (targetHeaderLower === 'present health') {
      legacyAliases = ['Present health situation'];
    }
    if (legacyAliases) {
      var legacyCol = findExactColumnIndex(headerValues, legacyAliases, -1);
      if (legacyCol !== -1) {
        targetColIdx = legacyCol;
        var upgradedHeaderCell = deptSheet.getRange(targetSec.headerRow, targetColIdx);
        upgradedHeaderCell.setValue(targetHeader).setFontWeight('bold');
        applyWrapText(upgradedHeaderCell);
        headerValues[targetColIdx - 1] = targetHeader;
      }
    }
  }
  if (targetColIdx === -1 && targetHeaderLower !== 'counselling' && targetHeaderLower !== 'counselling needed') {
    targetColIdx = findColumnIndex(headerValues, [targetHeader], -1);
  }
  if (targetColIdx === -1) {
    var nonEmptyHeaderCount = 0;
    for (var hc = 0; hc < headerValues.length; hc++) {
      if (String(headerValues[hc] || '').trim() !== '') {
        nonEmptyHeaderCount = hc + 1;
      }
    }
    targetColIdx = nonEmptyHeaderCount + 1;
    var addedHeaderCell = deptSheet.getRange(targetSec.headerRow, targetColIdx);
    addedHeaderCell.setValue(targetHeader).setFontWeight('bold');
    applyWrapText(addedHeaderCell);
    headerValues[targetColIdx - 1] = targetHeader;
  }

  var emisCol = findColumnIndex(headerValues, ['emis_id', 'emis id', 'emis'], 8);
  var nameCol = findColumnIndex(headerValues, ['student name', 'name of the student'], 6);
  var targetEmis = normalizeId(item.emisId);
  var targetName = String(item.studentName || '').trim().toLowerCase();

  // Search ONLY inside this month's student rows
  var matchedRow = -1;
  if (targetSec.lastDataRow > targetSec.headerRow) {
    var dataHeight = targetSec.lastDataRow - targetSec.headerRow;
    var idRange = deptSheet.getRange(targetSec.headerRow + 1, 1, dataHeight, Math.max(emisCol, nameCol)).getValues();
    if (targetEmis) {
      for (var d = 0; d < idRange.length; d++) {
        if (normalizeId(idRange[d][emisCol - 1]) === targetEmis) {
          matchedRow = targetSec.headerRow + 1 + d;
          break;
        }
      }
    }
    if (matchedRow === -1 && targetName) {
      for (var d2 = 0; d2 < idRange.length; d2++) {
        if (String(idRange[d2][nameCol - 1] || '').trim().toLowerCase() === targetName) {
          matchedRow = targetSec.headerRow + 1 + d2;
          break;
        }
      }
    }
  }

  var sectionTotalCols = Math.max(headerValues.length, targetColIdx, MASTER_ATON_HEADERS.length);

  if (matchedRow === -1) {
    // Student not yet in this month's section -> insert data row ONLY (Cols A-N + filled field)
    var insertAtRow = targetSec.lastDataRow + 1;
    if (targetSec.lastDataRow < deptSheet.getLastRow()) {
      deptSheet.insertRowAfter(targetSec.lastDataRow);
    }

    var totalCols = sectionTotalCols;
    var newRow = [];
    for (var z = 0; z < totalCols; z++) {
      newRow.push('');
    }
    var rowMap = item.studentRowAtoN || {};
    for (var m = 0; m < MASTER_ATON_HEADERS.length; m++) {
      var colName = MASTER_ATON_HEADERS[m];
      var colNum = findColumnIndex(headerValues, [colName], m + 1);
      if (colNum >= 1 && rowMap[colName] !== undefined) {
        newRow[colNum - 1] = rowMap[colName];
      }
    }
    newRow[targetColIdx - 1] = valStr;
    var insertedRange = deptSheet.getRange(insertAtRow, 1, 1, totalCols);
    insertedRange.setValues([newRow]);
    applyWrapText(insertedRange);
    matchedRow = insertAtRow;
  } else if (!item._insertOnlyIfMissing) {
    // Student already exists in this month's section -> update ONLY the filled cell data
    var targetCell = deptSheet.getRange(matchedRow, targetColIdx);
    targetCell.setValue(valStr);
    applyWrapText(targetCell);
  }

  // Ensure Wrap Text is enabled across all editable columns (O onwards) and headers in this month's section
  var editableStartCol = MASTER_ATON_HEADERS.length + 1;
  if (sectionTotalCols >= editableStartCol && matchedRow >= targetSec.headerRow) {
    var secLastRow = Math.max(targetSec.lastDataRow, matchedRow);
    var editableBlock = deptSheet.getRange(
      targetSec.headerRow,
      editableStartCol,
      (secLastRow - targetSec.headerRow) + 1,
      (sectionTotalCols - editableStartCol) + 1
    );
    applyWrapText(editableBlock);
  }

  // When a department selects another department in "Transfer to other dept",
  // also ensure that transferred student is added into the target department sheet tab.
  var transferredToSheet = null;
  if (!item._insertOnlyIfMissing && targetHeader.toLowerCase().indexOf('transfer') !== -1 && valStr) {
    var transferTargetTab = resolveCanonicalDeptTab(valStr);
    if (transferTargetTab && transferTargetTab !== canonicalTabName) {
      var targetSpec = DEPT_TAB_SPECS[transferTargetTab] || [];
      var forwardRes = applyDepartmentTabUpdate(ss, {
        month: item.month,
        emisId: item.emisId,
        studentName: item.studentName,
        sNo: item.sNo,
        departmentTab: transferTargetTab,
        deptHeader: targetSpec[0] || 'Re-admitted',
        deptValue: '',
        departmentHeaders: MASTER_ATON_HEADERS.concat(targetSpec),
        studentRowAtoN: item.studentRowAtoN || {},
        _insertOnlyIfMissing: true
      });
      if (forwardRes && forwardRes.success) {
        transferredToSheet = forwardRes.sheet;
      }
    }
  }

  return {
    success: true,
    sheet: deptSheet.getName(),
    month: monthDisplay,
    row: matchedRow,
    column: targetColIdx,
    headersInitialized: headersInitializedNow,
    transferredToSheet: transferredToSheet
  };
}

function applyWrapText(range) {
  try {
    range.setWrap(true);
    if (typeof SpreadsheetApp !== 'undefined' && SpreadsheetApp.WrapStrategy && SpreadsheetApp.WrapStrategy.WRAP) {
      range.setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
    }
  } catch (ignore) {}
}

function styleMonthBannerRow(sheet, rowNum, monthText, width) {
  sheet.getRange(rowNum, 1).setValue(monthText);
  sheet.getRange(rowNum, 1, 1, Math.max(width, 1))
    .setBackground('#1e3a5f')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontSize(11);
}

function getNonEmptyCells(rowVals) {
  var list = [];
  for (var c = 0; c < rowVals.length; c++) {
    var s = String(rowVals[c] === null || rowVals[c] === undefined ? '' : rowVals[c]).trim();
    if (s !== '') list.push(s);
  }
  return list;
}

function hasNonEmptyRow(allValues) {
  for (var r = 0; r < allValues.length; r++) {
    if (getNonEmptyCells(allValues[r]).length > 0) return true;
  }
  return false;
}

function isHeaderRowValues(rowVals) {
  var joined = rowVals.map(function (c) {
    return String(c === null || c === undefined ? '' : c).toLowerCase().trim();
  }).join(' | ');
  return joined.indexOf('student name') !== -1 && (joined.indexOf('emis_id') !== -1 || joined.indexOf('emis id') !== -1);
}

function extractMonthToken(raw) {
  var clean = String(raw || '').toLowerCase().trim();
  if (!clean) return '';
  var m = clean.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i);
  if (!m) return '';
  return m[1].slice(0, 3).toLowerCase();
}

function normalizeMonthDisplay(raw) {
  var clean = String(raw || '').trim();
  if (!clean) return 'Oct 2026';
  var token = extractMonthToken(clean);
  if (!token) return clean;
  var names = {
    jan: 'Jan', feb: 'Feb', mar: 'Mar', apr: 'Apr',
    may: 'May', jun: 'Jun', jul: 'Jul', aug: 'Aug',
    sep: 'Sep', oct: 'Oct', nov: 'Nov', dec: 'Dec'
  };
  var yearMatch = clean.match(/\b(20\d{2})\b/);
  var year = yearMatch ? yearMatch[1] : '2026';
  return (names[token] || token) + ' ' + year;
}

function findExactOrCloseSheet(ss, nameStr) {
  var sheets = ss.getSheets();
  var cleanTarget = String(nameStr || '').toLowerCase().trim();
  for (var i = 0; i < sheets.length; i++) {
    if (sheets[i].getName().toLowerCase().trim() === cleanTarget) {
      return sheets[i];
    }
  }
  return null;
}

function findExactColumnIndex(headers, expectedNames, fallbackCol) {
  for (var c = 0; c < headers.length; c++) {
    var h = String(headers[c] || '').replace(/\s+/g, ' ').trim().toLowerCase();
    for (var e = 0; e < expectedNames.length; e++) {
      if (h === expectedNames[e].toLowerCase()) {
        return c + 1;
      }
    }
  }
  return fallbackCol;
}

function findColumnIndex(headers, expectedNames, fallbackCol) {
  var exact = findExactColumnIndex(headers, expectedNames, -1);
  if (exact !== -1) {
    return exact;
  }
  for (var c2 = 0; c2 < headers.length; c2++) {
    var h2 = String(headers[c2] || '').replace(/\s+/g, ' ').trim().toLowerCase();
    for (var e2 = 0; e2 < expectedNames.length; e2++) {
      if (h2.indexOf(expectedNames[e2].toLowerCase()) !== -1) {
        return c2 + 1;
      }
    }
  }
  return fallbackCol;
}

function normalizeId(val) {
  if (val === null || val === undefined) return '';
  var str = String(val).trim();
  if (/^\d+\.0+$/.test(str)) {
    str = str.replace(/\.0+$/, '');
  }
  return str;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
