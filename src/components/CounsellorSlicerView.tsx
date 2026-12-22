import React, { useState } from 'react';
import {
  Users,
  FileSpreadsheet,
  FileText,
  Search,
  Filter,
  RotateCcw,
  GraduationCap,
  ShieldAlert,
  HeartPulse,
  UserCheck,
} from 'lucide-react';
import type { StudentRecord } from '../sheetData';
import { doesTransferMatchSlicer, type DepartmentFieldDef } from '../departmentSchemas';
import { DepartmentStudentTable } from './DepartmentStudentTable';

interface CounsellorSlicerViewProps {
  agencyName: 'ICTC Counsellors';
  allStudents: StudentRecord[];
  selectedMonth: string;
  deptList: string[];
  presentStatusOptions: string[];
  onDeptFieldChange: (
    studentKey: string,
    slicerName: string,
    fieldDef: DepartmentFieldDef,
    value: string
  ) => void;
  onFieldBlur?: () => void;
  exportStudentsToExcel: (students: StudentRecord[], filename: string, departmentName?: string) => void;
  exportStudentsToWord: (students: StudentRecord[], title: string, departmentName?: string) => void;
}

export function CounsellorSlicerView({
  agencyName,
  allStudents,
  selectedMonth,
  deptList,
  presentStatusOptions,
  onDeptFieldChange,
  onFieldBlur,
  exportStudentsToExcel,
  exportStudentsToWord,
}: CounsellorSlicerViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('All');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [caseloadScope, setCaseloadScope] = useState<'assigned' | 'all_counselling'>('assigned');

  const agencyMeta = {
    'ICTC Counsellors': {
      icon: HeartPulse,
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      headerGradient: 'from-emerald-900 to-teal-950',
    },
  }[agencyName];

  const IconComponent = agencyMeta.icon;

  const assignedAgencyStudents = allStudents.filter((s) => s.lineDept === agencyName);
  const incomingTransfers = allStudents.filter(
    (s) =>
      s.lineDept !== agencyName &&
      Boolean(s.transferRequestDept) &&
      doesTransferMatchSlicer(s.transferRequestDept, agencyName)
  );

  const allCounsellingCases = allStudents.filter((s) => s.isCounsellingNeeded || /^y/i.test(s.counsellingYN || ''));

  const effectiveScope =
    caseloadScope === 'assigned' && assignedAgencyStudents.length === 0 && allCounsellingCases.length > 0
      ? 'all_counselling'
      : caseloadScope;

  const agencyStudents = effectiveScope === 'assigned' ? assignedAgencyStudents : allCounsellingCases;

  const filteredStudents = agencyStudents.filter((st) => {
    const matchDiv =
      selectedDivision === 'All' || st.division.toLowerCase() === selectedDivision.toLowerCase();
    const matchDept = selectedDept === 'All' || st.lineDept === selectedDept;
    const matchStatus = selectedStatus === 'All' || st.status === selectedStatus;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      st.studentName.toLowerCase().includes(q) ||
      st.school.toLowerCase().includes(q) ||
      st.block.toLowerCase().includes(q) ||
      st.taluk.toLowerCase().includes(q) ||
      st.lineDept.toLowerCase().includes(q) ||
      (st.counsellorName && st.counsellorName.toLowerCase().includes(q)) ||
      (st.dropoutReason && st.dropoutReason.toLowerCase().includes(q)) ||
      (st.actionTakenRemarks && st.actionTakenRemarks.toLowerCase().includes(q)) ||
      (st.deptRemarks && st.deptRemarks.toLowerCase().includes(q)) ||
      (st.emisId && st.emisId.includes(searchQuery));
    return matchDiv && matchDept && matchStatus && matchSearch;
  });

  const totalCaseload = agencyStudents.length;
  const reEnrolledCount = agencyStudents.filter((s) => s.isReEnrolled || /^y/i.test(s.reAdmitted || '')).length;
  const repeatersCount = agencyStudents.filter((s) => s.isRepeater).length;
  const repeatersReEnrolledCount = agencyStudents.filter(
    (s) => s.isRepeater && (s.isReEnrolled || /^y/i.test(s.reAdmitted || ''))
  ).length;

  return (
    <div className="space-y-6">
      {/* Header and Download Controls */}
      <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          className={`p-5 sm:p-6 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r ${agencyMeta.headerGradient} text-white`}
        >
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider ${agencyMeta.badgeColor}`}
              >
                {agencyName}
              </span>
              <span className="text-xs text-slate-200 font-bold">{selectedMonth} Directory</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5 mt-1.5">
              <IconComponent className="w-6 h-6 text-slate-200" />
              <span>{agencyName} — Student Caseload & Counselling Records</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() =>
                exportStudentsToExcel(
                  filteredStudents,
                  `${agencyName.replace(/\s+/g, '_')}_Students_${selectedMonth}`,
                  agencyName
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
              title="Download Excel format"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Excel (.xlsx)</span>
            </button>

            <button
              onClick={() =>
                exportStudentsToWord(
                  filteredStudents,
                  `${agencyName} Caseload Students — ${selectedMonth}`,
                  agencyName
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-white/20 hover:bg-white/30 text-white shadow-xs border border-white/30 transition-all active:scale-95 cursor-pointer"
              title="Download Word format"
            >
              <FileText className="w-4 h-4" />
              <span>Word (.doc)</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
          <div className="bg-[#1e3a5f] text-white px-3 py-2 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            <span>Assigned Caseload</span>
          </div>
          <div className="p-4">
            <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-mono tracking-tight">
              {totalCaseload}
            </div>
            <div className="text-xs sm:text-sm text-slate-700 mt-1 font-bold">Total Students</div>
          </div>
        </div>

        <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
          <div className="bg-emerald-800 text-white px-3 py-2 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Re-Admitted</span>
          </div>
          <div className="p-4">
            <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-emerald-950 font-mono tracking-tight">
              {reEnrolledCount}
            </div>
            <div className="text-xs sm:text-sm text-emerald-800 mt-1 font-bold">
              {totalCaseload > 0 ? ((reEnrolledCount / totalCaseload) * 100).toFixed(0) : 0}% Success Rate
            </div>
          </div>
        </div>

        <div className="bg-purple-50/70 border-2 border-purple-300 rounded-2xl overflow-hidden shadow-2xs text-center flex flex-col justify-between">
          <div className="bg-purple-900 text-white px-3 py-2 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Repeaters</span>
          </div>
          <div className="p-4">
            <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-purple-950 font-mono tracking-tight">
              {repeatersCount}
            </div>
            <div className="text-[11px] font-bold text-emerald-900 mt-1">
              Re-Enrolled in Repeaters:{' '}
              <span className="font-black font-mono">{repeatersReEnrolledCount}</span>
            </div>
            <div className="text-xs sm:text-sm text-purple-900 mt-1 font-bold">Repeater Caseload</div>
          </div>
        </div>
      </div>

      {/* Incoming Transfer Requests (shown separately, matching other line departments) */}
      {incomingTransfers.length > 0 && (
        <div className="bg-amber-50/70 border-2 border-amber-300 rounded-2xl overflow-hidden shadow-2xs">
          <div className="bg-amber-800 text-white px-5 py-3 flex items-center justify-between gap-2">
            <span className="text-sm font-black tracking-tight">
              Incoming Transfer Requests ({incomingTransfers.length})
            </span>
          </div>
          <div className="p-4 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm whitespace-nowrap">
              <thead className="bg-amber-100 text-amber-950 font-black border-b border-amber-300">
                <tr>
                  <th className="py-2 px-3">Student Name</th>
                  <th className="py-2 px-3">EMIS ID</th>
                  <th className="py-2 px-3">From Department</th>
                  <th className="py-2 px-3">School</th>
                  <th className="py-2 px-3">Reason for Transfer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-200 font-medium text-slate-800">
                {incomingTransfers.map((st, idx) => (
                  <tr key={`inc-ictc-${st.emisId || st.sNo}-${idx}`}>
                    <td className="py-2 px-3 font-bold text-slate-900">{st.studentName}</td>
                    <td className="py-2 px-3 font-mono font-bold">{st.emisId || '-'}</td>
                    <td className="py-2 px-3 font-bold text-amber-900">{st.lineDept}</td>
                    <td className="py-2 px-3">{st.school}</td>
                    <td className="py-2 px-3 whitespace-normal break-words max-w-sm">
                      {st.transferReason || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden space-y-4">
        <div className="bg-[#1e3a5f] text-white px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
              <Users className="w-5 h-5 text-slate-200" />
              <span>
                {agencyName} Records ({filteredStudents.length})
              </span>
            </h3>
            {allCounsellingCases.length > 0 && (
              <div className="inline-flex rounded-xl bg-white/10 p-0.5 border border-white/25 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setCaseloadScope('assigned')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    effectiveScope === 'assigned' ? 'bg-white text-[#1e3a5f]' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  Assigned ({assignedAgencyStudents.length})
                </button>
                <button
                  type="button"
                  onClick={() => setCaseloadScope('all_counselling')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    effectiveScope === 'all_counselling'
                      ? 'bg-white text-[#1e3a5f]'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  All Counselling ({allCounsellingCases.length})
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-300 shadow-2xs">
              <Filter className="w-4 h-4 text-slate-700 shrink-0" />
              <label htmlFor={`${agencyName}-div-filter`} className="text-xs font-bold text-slate-700 uppercase">
                Division:
              </label>
              <select
                id={`${agencyName}-div-filter`}
                value={selectedDivision}
                onChange={(e) => setSelectedDivision(e.target.value)}
                className="text-xs sm:text-sm font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="All">All Divisions</option>
                <option value="Kovilpatti">Kovilpatti</option>
                <option value="Thoothukudi">Thoothukudi</option>
                <option value="Tiruchendur">Tiruchendur</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-300 shadow-2xs">
              <Filter className="w-4 h-4 text-slate-700 shrink-0" />
              <label htmlFor={`${agencyName}-dept-filter`} className="text-xs font-bold text-slate-700 uppercase">
                Dept:
              </label>
              <select
                id={`${agencyName}-dept-filter`}
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="text-xs sm:text-sm font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="All">All Depts</option>
                {deptList.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-300 shadow-2xs">
              <label htmlFor={`${agencyName}-status-filter`} className="text-xs font-bold text-slate-700 uppercase">
                Status:
              </label>
              <select
                id={`${agencyName}-status-filter`}
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="text-xs sm:text-sm font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer max-w-[140px] truncate"
              >
                <option value="All">All Statuses</option>
                {presentStatusOptions.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search student, EMIS, remarks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="text-xs sm:text-sm pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400 w-full sm:w-56 font-medium"
              />
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 pt-0">
          <DepartmentStudentTable
            slicerName={agencyName}
            students={filteredStudents}
            onDeptFieldChange={onDeptFieldChange}
            onFieldBlur={onFieldBlur}
            emptyMessage={`No student records match the selected filters for ${agencyName}.`}
          />
        </div>
      </div>
    </div>
  );
}
