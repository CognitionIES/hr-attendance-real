import * as XLSX from "xlsx";
import { EmployeeSummary } from "../types/attendance";
import { formatMinutes } from "./timeUtils";

export const createHRSummarySheet = async (
  summaries: EmployeeSummary[]
): Promise<Blob> => {
  const wb = XLSX.utils.book_new();
  const data = [
    [
      "S.No",
      "Emp No",
      "Name",
      "Working Days",
      "Absent (Total)",
      "PL & WO",
      "Absent (Excl. PL&WO)",
      "Late Logins",
      "Days < 8:30",
      "Missed Punches",
      "Total Hours",
      "Average Hours",
      "Total OT Hrs",
      "OT Days",
      "Half Days",
      "Short Full Days",
      "Earliest Login",
      "Latest Login",
      "Earliest Logout",
      "Latest Logout",
      "Compliance %",
    ],
    ...summaries.map((summary) => [
      summary.sno,
      summary.empNo,
      summary.name,
      summary.metrics.workingDays,
      summary.metrics.absentIncludingWOPL,
      summary.metrics.plAndWO,
      summary.metrics.absentWithoutWOPL,
      summary.metrics.lateLogins,
      summary.metrics.daysLessThan830,
      summary.metrics.missedPunches,
      formatMinutes(summary.metrics.totalHours),
      summary.metrics.averageHours
        ? formatMinutes(summary.metrics.averageHours)
        : "No data",
      formatMinutes(summary.metrics.totalOvertimeHrs),
      summary.metrics.overtimeDays,
      summary.metrics.halfDays,
      summary.metrics.shortFullDays,
      formatMinutes(summary.metrics.earliestLogin),
      formatMinutes(summary.metrics.latestLogin),
      formatMinutes(summary.metrics.earliestLogout),
      formatMinutes(summary.metrics.latestLogout),
      summary.metrics.compliancePercentage.toFixed(2),
    ]),
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, "HR Summary");
  const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  return new Blob([wbout], { type: "application/octet-stream" });
};
