import React from 'react';
import {
  DEPARTMENT_SCHEMAS,
  DepartmentFieldDef,
  doesTransferMatchSlicer,
  normalizeDateInputValue,
  normalizeYNValue,
} from '../departmentSchemas';
import type { StudentRecord } from '../sheetData';

interface DepartmentStudentTableProps {
  slicerName: string;
  students: StudentRecord[];
  onDeptFieldChange: (
    studentKey: string,
    slicerName: string,
    fieldDef: DepartmentFieldDef,
    value: string
  ) => void;
  onFieldBlur?: () => void;
  highlightTaluk?: boolean;
  emptyMessage?: string;
}

const HEADER_THEME: Record<string, { th: string; td: string }> = {
  reAdmitted: {
    th: 'bg-emerald-900 border-emerald-800',
    td: 'bg-emerald-50/40 border-emerald-200',
  },
  problemIdentification: {
    th: 'bg-rose-900 border-rose-800',
    td: 'bg-rose-50/40 border-rose-200',
  },
  presentHealthSituation: {
    th: 'bg-amber-900 border-amber-800',
    td: 'bg-amber-50/40 border-amber-200',
  },
  acuteOrChronic: {
    th: 'bg-fuchsia-900 border-fuchsia-800',
    td: 'bg-fuchsia-50/40 border-fuchsia-200',
  },
  fitForSchool: {
    th: 'bg-teal-900 border-teal-800',
    td: 'bg-teal-50/40 border-teal-200',
  },
  involvedInLabour: {
    th: 'bg-amber-900 border-amber-800',
    td: 'bg-amber-50/40 border-amber-200',
  },
  involvedInFishing: {
    th: 'bg-sky-900 border-sky-800',
    td: 'bg-sky-50/40 border-sky-200',
  },
  whereEmployed: {
    th: 'bg-indigo-900 border-indigo-800',
    td: 'bg-indigo-50/40 border-indigo-200',
  },
  dropoutReason: {
    th: 'bg-sky-900 border-sky-800',
    td: 'bg-sky-50/40 border-sky-200',
  },
  counsellorName: {
    th: 'bg-indigo-900 border-indigo-800',
    td: 'bg-indigo-50/40 border-indigo-200',
  },
  counsellingDate: {
    th: 'bg-violet-900 border-violet-800',
    td: 'bg-violet-50/40 border-violet-200',
  },
  typeOfCounselling: {
    th: 'bg-purple-900 border-purple-800',
    td: 'bg-purple-50/40 border-purple-200',
  },
  transferRequestDept: {
    th: 'bg-teal-900 border-teal-800',
    td: 'bg-teal-50/40 border-teal-200',
  },
  transferReason: {
    th: 'bg-teal-950 border-teal-800',
    td: 'bg-teal-50/30 border-teal-200',
  },
  counsellingYN: {
    th: 'bg-rose-900 border-rose-800',
    td: 'bg-rose-50/40 border-rose-200',
  },
  actionTakenRemarks: {
    th: 'bg-cyan-900 border-cyan-800',
    td: 'bg-cyan-50/40 border-cyan-200',
  },
};

function getFieldValue(student: StudentRecord, fieldKey: string, slicerName: string): string {
  const deptMap = student.deptTabValues;
  const ownDeptVal = deptMap?.[slicerName]?.[fieldKey];
  const hasOwnDeptVal = ownDeptVal !== undefined;
  const otherDeptHasVal =
    !hasOwnDeptVal &&
    Boolean(deptMap) &&
    Object.entries(deptMap!).some(
      ([deptKey, fields]) => deptKey !== slicerName && fields?.[fieldKey] !== undefined
    );

  const raw = hasOwnDeptVal
    ? ownDeptVal
    : otherDeptHasVal
    ? ''
    : (() => {
        switch (fieldKey) {
          case 'reAdmitted':
            return student.reAdmitted || '';
          case 'problemIdentification':
            return student.problemIdentification || '';
          case 'presentHealthSituation':
            return student.presentHealthSituation || '';
          case 'acuteOrChronic':
            return student.acuteOrChronic || '';
          case 'fitForSchool':
            return student.fitForSchool || '';
          case 'involvedInLabour':
            return student.involvedInLabour || '';
          case 'involvedInFishing':
            return student.involvedInFishing || '';
          case 'whereEmployed':
            return student.whereEmployed || '';
          case 'dropoutReason':
            return student.dropoutReason || '';
          case 'counsellorName':
            return student.counsellorName || '';
          case 'counsellingDate':
            return student.counsellingDate || '';
          case 'typeOfCounselling':
            return student.typeOfCounselling || '';
          case 'transferRequestDept':
            return student.transferRequestDept || '';
          case 'transferReason':
            return student.transferReason || '';
          case 'counsellingYN':
            return student.counsellingYN !== undefined
              ? student.counsellingYN
              : student.counsellingRequired || '';
          case 'actionTakenRemarks':
            return student.actionTakenRemarks !== undefined
              ? student.actionTakenRemarks
              : student.deptRemarks || '';
          default:
            return '';
        }
      })();

  switch (fieldKey) {
    case 'reAdmitted':
    case 'fitForSchool':
    case 'involvedInLabour':
    case 'involvedInFishing':
    case 'counsellingYN':
      return normalizeYNValue(raw);
    case 'counsellingDate':
      return normalizeDateInputValue(raw);
    case 'transferRequestDept': {
      const rawT = (raw || '').trim();
      return /district child protection/i.test(rawT) ? 'DCPO' : rawT;
    }
    default:
      return raw || '';
  }
}

export function DepartmentStudentTable({
  slicerName,
  students,
  onDeptFieldChange,
  onFieldBlur,
  highlightTaluk = false,
  emptyMessage = 'No student records match your search criteria.',
}: DepartmentStudentTableProps) {
  const schema = DEPARTMENT_SCHEMAS[slicerName];
  const fields = schema?.fields || [];

  return (
    <div className="overflow-x-auto rounded-xl border-2 border-slate-300 max-h-[34rem] overflow-y-auto bg-white">
      <table className="w-full text-left text-xs sm:text-sm whitespace-nowrap">
        <thead className="bg-[#1e3a5f] text-white font-black border-b-2 border-slate-400 sticky top-0 z-30 shadow-xs">
          <tr>
            {/* Master Sheet Cols A to N (with S.No & Student Name pinned on left for usability) */}
            <th className="py-3 px-3 md:sticky md:left-0 md:z-30 bg-[#1e3a5f] w-12 text-center">
              S.No
            </th>
            <th className="py-3 px-3.5 md:sticky md:left-12 md:z-30 bg-[#1e3a5f] md:shadow-[2px_0_5px_-2px_rgba(0,0,0,0.18)] min-w-44">
              Student Name
            </th>
            <th className="py-3 px-3">EMIS ID</th>
            <th className="py-3 px-3">Division</th>
            <th className="py-3 px-3">Taluk</th>
            <th className="py-3 px-3">Block</th>
            <th className="py-3 px-3.5">School</th>
            <th className="py-3 px-3">Category</th>
            <th className="py-3 px-3 text-center">Gender</th>
            <th className="py-3 px-3 text-center">Std</th>
            <th className="py-3 px-3 text-center">Sec</th>
            <th className="py-3 px-3 text-center">Absent Days</th>
            <th className="py-3 px-3.5">Address</th>
            <th className="py-3 px-3">Contact No</th>

            {/* Department-Specific Designed Columns from Spec Document */}
            {fields.map((field) => {
              const theme = HEADER_THEME[field.key] || {
                th: 'bg-indigo-900 border-indigo-800',
                td: 'bg-indigo-50/40 border-indigo-200',
              };
              const minWClass =
                field.type === 'textarea'
                  ? 'min-w-60 whitespace-normal text-center'
                  : field.type === 'text' || field.type === 'transfer' || field.type === 'select'
                  ? 'min-w-48'
                  : field.type === 'date'
                  ? 'min-w-40'
                  : 'min-w-32 text-center';
              return (
                <th
                  key={`th-${slicerName}-${field.key}`}
                  className={`py-3 px-3.5 text-white font-black border-l border-r whitespace-normal break-words leading-snug ${theme.th} ${minWClass}`}
                >
                  {field.label}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-200 font-medium text-slate-800">
          {students.map((st, idx) => {
            const key = st.emisId || String(st.sNo);
            return (
              <tr
                key={`${slicerName}-${key}-${idx}`}
                className="hover:bg-slate-50 transition-colors group"
              >
                <td className="py-2.5 px-3 font-bold text-slate-600 md:sticky md:left-0 md:z-20 bg-white group-hover:bg-slate-50 text-center">
                  {st.sNo}
                </td>
                <td className="py-2.5 px-3.5 font-black text-slate-900 md:sticky md:left-12 md:z-20 bg-white group-hover:bg-slate-50 md:shadow-[2px_0_5px_-2px_rgba(0,0,0,0.12)]">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span>{st.studentName}</span>
                    {st.isRepeater && (
                      <span
                        className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-900 border border-purple-300 text-[10px] font-black uppercase"
                        title="Repeater"
                      >
                        Rep
                      </span>
                    )}
                    {st.transferRequestDept &&
                      doesTransferMatchSlicer(st.transferRequestDept, slicerName) &&
                      st.lineDept.trim().toLowerCase() !== slicerName.toLowerCase() && (
                        <span
                          className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black"
                          title={`Transferred from ${st.lineDept}`}
                        >
                          Transferred from {st.lineDept}
                        </span>
                      )}
                  </div>
                </td>
                <td className="py-2.5 px-3 font-mono text-slate-700 font-bold">
                  {st.emisId || '-'}
                </td>
                <td className="py-2.5 px-3 text-slate-700">{st.division}</td>
                <td
                  className={`py-2.5 px-3 font-bold ${
                    highlightTaluk ? 'text-teal-900 bg-teal-50/60' : 'text-slate-800'
                  }`}
                >
                  {st.taluk}
                </td>
                <td className="py-2.5 px-3 font-bold text-slate-800">{st.block}</td>
                <td className="py-2.5 px-3.5 text-slate-700 max-w-xs truncate" title={st.school}>
                  {st.school}
                </td>
                <td className="py-2.5 px-3 text-slate-600">{st.category}</td>
                <td className="py-2.5 px-3 text-center text-slate-700">{st.gender}</td>
                <td className="py-2.5 px-3 text-center font-bold text-slate-800">{st.std || '-'}</td>
                <td className="py-2.5 px-3 text-center font-bold text-slate-700">{st.sec || '-'}</td>
                <td className="py-2.5 px-3 text-center font-bold font-mono text-slate-800">
                  {st.absentDays || '-'}
                </td>
                <td className="py-2.5 px-3.5 text-slate-600 max-w-xs truncate" title={st.address}>
                  {st.address || '-'}
                </td>
                <td className="py-2.5 px-3 font-bold font-mono text-slate-800">
                  {st.contactNo || '-'}
                </td>

                {/* Department-Specific Controls */}
                {fields.map((field) => {
                  const val = getFieldValue(st, field.key, slicerName);
                  const theme = HEADER_THEME[field.key] || {
                    th: 'bg-indigo-900 border-indigo-800',
                    td: 'bg-indigo-50/40 border-indigo-200',
                  };

                  if (field.type === 'yn') {
                    return (
                      <td
                        key={`td-${key}-${field.key}`}
                        className={`py-2 px-3 border-l border-r whitespace-normal break-words align-top ${theme.td}`}
                      >
                        <select
                          value={val}
                          onChange={(e) => onDeptFieldChange(key, slicerName, field, e.target.value)}
                          className={`w-full min-w-[104px] text-xs sm:text-sm font-bold py-1.5 px-2.5 rounded-lg border-2 shadow-2xs cursor-pointer focus:outline-none whitespace-normal ${
                            val === 'Yes'
                              ? 'border-emerald-400 bg-emerald-50 text-emerald-950 focus:ring-2 focus:ring-emerald-500'
                              : val === 'No'
                              ? 'border-rose-400 bg-rose-50 text-rose-950 focus:ring-2 focus:ring-rose-500'
                              : 'border-slate-300 bg-white text-slate-800 focus:ring-2 focus:ring-slate-400'
                          }`}
                          title={`${field.label} (Yes / No)`}
                        >
                          <option value="">Select (Yes/No)</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </td>
                    );
                  }

                  if (field.type === 'transfer') {
                    const opts = (field.options || []).filter(
                      (opt) =>
                        !doesTransferMatchSlicer(opt, slicerName) &&
                        !doesTransferMatchSlicer(opt, st.lineDept || '')
                    );
                    const isSelfVal =
                      Boolean(val) &&
                      (doesTransferMatchSlicer(val, slicerName) ||
                        doesTransferMatchSlicer(val, st.lineDept || ''));
                    const selectVal = isSelfVal ? '' : val;
                    return (
                      <td
                        key={`td-${key}-${field.key}`}
                        className={`py-2 px-3 border-l border-r whitespace-normal break-words align-top ${theme.td}`}
                      >
                        <select
                          value={selectVal}
                          onChange={(e) => onDeptFieldChange(key, slicerName, field, e.target.value)}
                          className="w-full min-w-[180px] text-xs font-bold py-1.5 px-2.5 rounded-lg border-2 border-teal-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-2xs cursor-pointer whitespace-normal"
                          title={field.label}
                        >
                          <option value="">No Transfer</option>
                          {opts.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                          {selectVal && !opts.includes(selectVal) && (
                            <option value={selectVal}>{selectVal}</option>
                          )}
                        </select>
                      </td>
                    );
                  }

                  if (field.type === 'select') {
                    const opts = field.options || [];
                    const isAcuteChronic = field.key === 'acuteOrChronic';
                    const selectStyle = isAcuteChronic
                      ? val === 'Acute'
                        ? 'border-amber-400 bg-amber-50 text-amber-950 focus:ring-2 focus:ring-amber-500'
                        : val === 'Chronic'
                        ? 'border-rose-400 bg-rose-50 text-rose-950 focus:ring-2 focus:ring-rose-500'
                        : 'border-slate-300 bg-white text-slate-800 focus:ring-2 focus:ring-slate-400'
                      : 'border-purple-300 bg-white text-slate-900 focus:ring-2 focus:ring-purple-500';
                    return (
                      <td
                        key={`td-${key}-${field.key}`}
                        className={`py-2 px-3 border-l border-r whitespace-normal break-words align-top ${theme.td}`}
                      >
                        <select
                          value={val}
                          onChange={(e) => onDeptFieldChange(key, slicerName, field, e.target.value)}
                          className={`w-full min-w-[160px] text-xs font-bold py-1.5 px-2.5 rounded-lg border-2 focus:outline-none shadow-2xs cursor-pointer whitespace-normal ${selectStyle}`}
                          title={field.label}
                        >
                          <option value="">{isAcuteChronic ? 'Select (Acute/Chronic)' : `Select ${field.label}`}</option>
                          {opts.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                          {val && !opts.includes(val) && <option value={val}>{val}</option>}
                        </select>
                      </td>
                    );
                  }

                  if (field.type === 'date') {
                    return (
                      <td
                        key={`td-${key}-${field.key}`}
                        className={`py-2 px-3 border-l border-r whitespace-normal break-words align-top ${theme.td}`}
                      >
                        <input
                          type="date"
                          value={val}
                          onChange={(e) => onDeptFieldChange(key, slicerName, field, e.target.value)}
                          onBlur={onFieldBlur}
                          className="w-full min-w-[145px] text-xs font-bold py-1.5 px-2.5 rounded-lg border-2 border-violet-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 shadow-2xs cursor-pointer"
                          title={field.label}
                        />
                      </td>
                    );
                  }

                  if (field.type === 'textarea') {
                    return (
                      <td
                        key={`td-${key}-${field.key}`}
                        className={`py-2 px-3 border-l border-r whitespace-normal break-words align-top ${theme.td}`}
                      >
                        <textarea
                          rows={2}
                          value={val}
                          placeholder={field.placeholder || 'Enter remarks...'}
                          onChange={(e) => onDeptFieldChange(key, slicerName, field, e.target.value)}
                          onBlur={onFieldBlur}
                          className="w-full min-w-[220px] max-w-sm text-xs font-semibold py-1.5 px-2.5 rounded-lg border-2 border-cyan-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 shadow-2xs placeholder:text-slate-400 placeholder:italic resize-y whitespace-pre-wrap break-words leading-relaxed"
                          title={field.label}
                        />
                      </td>
                    );
                  }

                  return (
                    <td
                      key={`td-${key}-${field.key}`}
                      className={`py-2 px-3 border-l border-r whitespace-normal break-words align-top ${theme.td}`}
                    >
                      <textarea
                        rows={2}
                        value={val}
                        placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                        onChange={(e) => onDeptFieldChange(key, slicerName, field, e.target.value)}
                        onBlur={onFieldBlur}
                        className="w-full min-w-[200px] max-w-sm text-xs sm:text-sm font-medium py-1.5 px-2.5 rounded-lg border-2 border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs placeholder:text-slate-400 placeholder:italic resize-y whitespace-pre-wrap break-words leading-relaxed"
                        title={`${field.label} — Wrap Text`}
                      />
                    </td>
                  );
                })}
              </tr>
            );
          })}

          {students.length === 0 && (
            <tr>
              <td
                colSpan={14 + fields.length}
                className="py-12 text-center text-slate-500 font-bold"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
