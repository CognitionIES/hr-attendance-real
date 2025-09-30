import jsPDF from "jspdf";
import { EmployeeSummary, DashboardData } from "../types/attendance";
import { formatMinutes } from "./timeUtils";

export const createHRPDF = async (
  summaries: EmployeeSummary[],
  dashboard: DashboardData
): Promise<Blob> => {
  const doc = new jsPDF();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(16);
  doc.text("HR Attendance Summary", 20, 20);

  // Dashboard Summary
  doc.setFontSize(12);
  doc.text("Dashboard Summary", 20, 30);
  doc.text(`Total Average Hours: ${dashboard.total_avg_hours}`, 20, 40);
  doc.text(`% Late Logins: ${dashboard.pct_late_logins}%`, 20, 50);
  doc.text(`% OT Days: ${dashboard.pct_ot_days}%`, 20, 60);
  doc.text(`Total Employees: ${dashboard.total_employees}`, 20, 70);

  // Employee Table
  const headers = [
    "S.No",
    "Emp No",
    "Name",
    "Working Days",
    "Absent (Total)",
    "PL & WO",
    "Absent",
    "Late Logins",
    "< 8:30",
    "Missed Punches",
    "Total Hours",
    "Avg Hours",
    "Total OT Hrs",
    "OT Days",
    "Half Days",
    "Short Full Days",
    "Earliest Login",
    "Latest Login",
    "Earliest Logout",
    "Latest Logout",
    "Compliance %",
  ];

  const data = summaries.map((summary) => [
    summary.sno.toString(),
    summary.empNo,
    summary.name,
    summary.metrics.workingDays.toString(),
    summary.metrics.absentIncludingWOPL.toString(),
    summary.metrics.plAndWO.toString(),
    summary.metrics.absentWithoutWOPL.toString(),
    summary.metrics.lateLogins.toString(),
    summary.metrics.daysLessThan830.toString(),
    summary.metrics.missedPunches.toString(),
    formatMinutes(summary.metrics.totalHours),
    summary.metrics.averageHours
      ? formatMinutes(summary.metrics.averageHours)
      : "No data",
    formatMinutes(summary.metrics.totalOvertimeHrs),
    summary.metrics.overtimeDays.toString(),
    summary.metrics.halfDays.toString(),
    summary.metrics.shortFullDays.toString(),
    formatMinutes(summary.metrics.earliestLogin),
    formatMinutes(summary.metrics.latestLogin),
    formatMinutes(summary.metrics.earliestLogout),
    formatMinutes(summary.metrics.latestLogout),
    summary.metrics.compliancePercentage.toFixed(2),
  ]);

  // Simple table rendering
  const startY = 80;
  const rowHeight = 10;
  const colWidths = [
    10, 20, 30, 20, 20, 15, 20, 15, 15, 15, 20, 20, 20, 15, 15, 15, 20, 20, 20,
    20, 20,
  ];

  // Headers
  doc.setFontSize(10);
  headers.forEach((header, i) => {
    doc.text(
      header,
      10 + colWidths.slice(0, i).reduce((a, b) => a + b, 0),
      startY
    );
  });

  // Data rows
  data.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      doc.text(
        cell,
        10 + colWidths.slice(0, colIndex).reduce((a, b) => a + b, 0),
        startY + (rowIndex + 1) * rowHeight
      );
    });
  });

  return doc.output("blob");
};
