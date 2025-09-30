import React from "react";
import { EmployeeSummary } from "../types/attendance";
import { formatMinutes } from "../utils/timeUtils";

interface SummaryTableProps {
  summaries: EmployeeSummary[];
}

export const SummaryTable: React.FC<SummaryTableProps> = ({ summaries }) => {
  if (summaries.length === 0) {
    return null;
  }
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
      <h3 className="text-xl font-semibold text-slate-900 mb-6">HR Summary Report</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">S.No</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Emp No</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Working Days</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Absent (Total)</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">PL&WO</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Absent</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Late Logins</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Days  8:30</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Missed Punches</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Total Hours</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Avg Hours</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Total OT Hrs</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">OT Days</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Half Days</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Short Full Days</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Earliest Login</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Latest Login</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Earliest Logout</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Latest Logout</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Compliance %</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {summaries.map((summary, index) => (
              <tr key={index} className="hover:bg-slate-50">
                <td className="px-4 py-4 text-sm font-medium text-slate-900">{summary.sno || "-"}</td>
                <td className="px-4 py-4 text-sm font-medium text-slate-900">{summary.empNo}</td>
                <td className="px-4 py-4 text-sm text-slate-900">{summary.name}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{summary.metrics.workingDays}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{summary.metrics.absentIncludingWOPL}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{summary.metrics.plAndWO}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{summary.metrics.absentWithoutWOPL}</td>
                <td className="px-4 py-4 text-sm text-slate-600">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      summary.metrics.lateLogins > 5
                        ? "bg-red-100 text-red-800"
                        : summary.metrics.lateLogins > 2
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {summary.metrics.lateLogins}
                  </span>
                </td>
                <td className="px-4 py-4 text-sm text-slate-600">{summary.metrics.daysLessThan830}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{summary.metrics.missedPunches}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{formatMinutes(summary.metrics.totalHours)}</td>
                <td className="px-4 py-4 text-sm text-slate-600">
                  {summary.metrics.averageHours ? formatMinutes(summary.metrics.averageHours) : "No data"}
                </td>
                <td className="px-4 py-4 text-sm text-slate-600">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      summary.metrics.totalOvertimeHrs > 1200 ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    {formatMinutes(summary.metrics.totalOvertimeHrs)}
                  </span>
                </td>
                <td className="px-4 py-4 text-sm text-slate-600">{summary.metrics.overtimeDays}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{summary.metrics.halfDays}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{summary.metrics.shortFullDays}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{formatMinutes(summary.metrics.earliestLogin)}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{formatMinutes(summary.metrics.latestLogin)}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{formatMinutes(summary.metrics.earliestLogout)}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{formatMinutes(summary.metrics.latestLogout)}</td>
                <td className="px-4 py-4 text-sm text-slate-600">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      summary.metrics.compliancePercentage >= 95
                        ? "bg-green-100 text-green-800"
                        : summary.metrics.compliancePercentage >= 85
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {summary.metrics.compliancePercentage.toFixed(2)}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
