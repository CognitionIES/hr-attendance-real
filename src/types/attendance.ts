export interface AttendanceRecord {
  day: number;
  inMins?: number;
  outMins?: number;
  workMins?: number;
  inFrac?: number;
  outFrac?: number;
  workingFrac?: number;
  isWeekOff: boolean;
  isPublicHoliday: boolean;
}

export interface EmployeeData {
  sno: number;
  empNo: string;
  name: string;
  records: AttendanceRecord[];
}

export interface CalculatedMetrics {
  workingDays: number;
  absentIncludingWOPL: number;
  plAndWO: number;
  absentWithoutWOPL: number;
  lateLogins: number;
  daysLessThan830: number;
  missedPunches: number;
  totalHours: number;
  averageHours: number | null;
  totalOvertimeHrs: number;
  overtimeDays: number;
  halfDays: number;
  shortFullDays: number;
  earliestLogin: number | null;
  latestLogin: number | null;
  earliestLogout: number | null;
  latestLogout: number | null;
  compliancePercentage: number;
}

export interface EmployeeSummary {
  sno: number;
  empNo: string;
  name: string;
  metrics: CalculatedMetrics;
  records: AttendanceRecord[];
}

export interface DashboardData {
  total_avg_hours: string;
  pct_late_logins: string;
  pct_ot_days: string;
  total_employees: number;
}
