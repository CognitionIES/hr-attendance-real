/* eslint-disable no-control-regex */
import { parse, isBefore, isAfter, isValid } from "date-fns";
import {
  EmployeeData,
  EmployeeSummary,
  CalculatedMetrics,
} from "../types/attendance";
import { formatMinutes } from "./timeUtils";

export const calculateEmployeeMetrics = (
  employee: EmployeeData,
  startDateStr?: string,
  endDateStr?: string
): EmployeeSummary => {
  console.log(
    `Calculating metrics for ${employee.name} (Emp No: ${employee.empNo})`
  );

  const { records } = employee;

  // Validate date inputs
  if (startDateStr && !isValid(parse(startDateStr, "yyyy-MM-dd", new Date()))) {
    const errMsg = "Invalid start date format (use YYYY-MM-DD)";
    console.error(errMsg);
    throw new Error(errMsg);
  }
  if (endDateStr && !isValid(parse(endDateStr, "yyyy-MM-dd", new Date()))) {
    const errMsg = "Invalid end date format (use YYYY-MM-DD)";
    console.error(errMsg);
    throw new Error(errMsg);
  }
  if (
    startDateStr &&
    endDateStr &&
    isAfter(
      parse(startDateStr, "yyyy-MM-dd", new Date()),
      parse(endDateStr, "yyyy-MM-dd", new Date())
    )
  ) {
    const errMsg = "Start date must be before or equal to end date";
    console.error(errMsg);
    throw new Error(errMsg);
  }

  // Filter records by date range
  let filteredRecords = records;
  const monthYear = "2025-09"; // Hardcoded from Test-1.xlsx
  if (startDateStr) {
    const startDate = parse(startDateStr, "yyyy-MM-dd", new Date());
    filteredRecords = filteredRecords.filter((r) => {
      const date = parse(`${monthYear}-${r.day}`, "yyyy-MM-dd", new Date());
      return !isBefore(date, startDate);
    });
  }
  if (endDateStr) {
    const endDate = parse(endDateStr, "yyyy-MM-dd", new Date());
    filteredRecords = filteredRecords.filter((r) => {
      const date = parse(`${monthYear}-${r.day}`, "yyyy-MM-dd", new Date());
      return !isAfter(date, endDate);
    });
  }

  let workingDays = 0;
  let absentIncludingWOPL = 0;
  let plAndWO = 0;
  let absentWithoutWOPL = 0;
  let lateLogins = 0;
  let daysLessThan830 = 0;
  let missedPunches = 0;
  let totalWorkMins = 0;
  let totalOTMins = 0;
  let overtimeDays = 0;
  let halfDays = 0;
  let shortFullDays = 0;
  let minInMins: number | null = null;
  let maxInMins: number | null = null;
  let minOutMins: number | null = null;
  let maxOutMins: number | null = null;

  // Thresholds in minutes
  const LOGIN_CUTOFF = 10 * 60 + 30; // 10:30 = 630 minutes
  const FULL_DAY = 8.5 * 60; // 8:30 = 510 minutes
  const HALF_DAY_MIN = 4.5 * 60; // 4:30 = 270 minutes
  const HALF_DAY_MAX = 5 * 60; // 5:00 = 300 minutes
  const OT_WEEKDAY = 10.5 * 60; // 10:30 = 630 minutes
  const OT_SUNDAY = 4 * 60; // 4:00 = 240 minutes
  const MAX_HOURS = 24 * 60; // 24:00 = 1440 minutes

  filteredRecords.forEach((r) => {
    const { inMins, outMins, workMins, isWeekOff, isPublicHoliday } = r;
    const minutes =
      workMins && workMins >= 0 && workMins <= MAX_HOURS ? workMins : 0;

    // Log record details
    console.log(
      `Day ${r.day}: workMins=${minutes}, inMins=${inMins}, outMins=${outMins}, isWeekOff=${isWeekOff}, isPublicHoliday=${isPublicHoliday}`
    );

    // Validate In/Out consistency
    if (
      inMins !== undefined &&
      outMins !== undefined &&
      workMins !== undefined
    ) {
      const calcWorkMins = outMins - inMins;
      if (Math.abs(calcWorkMins - workMins) > 5) {
        console.warn(
          `Day ${r.day}: Working hours (${workMins}) mismatch with In-Out (${calcWorkMins})`
        );
      }
    }

    // Missed punches: Work hours but missing In or Out
    if (minutes > 0 && (inMins === undefined || outMins === undefined)) {
      missedPunches++;
      workingDays++;
      totalWorkMins += minutes;
      console.log(
        `Day ${r.day}: Missed punch detected, counted as working day`
      );
      return;
    }

    // Week off or public holiday with no hours
    if ((isWeekOff || isPublicHoliday) && minutes === 0) {
      plAndWO++;
      absentIncludingWOPL++;
      console.log(`Day ${r.day}: Off day with no hours, counted as PL&WO`);
      return;
    }

    // Any day with hours > 0 is a working day
    if (minutes > 0) {
      workingDays++;
      totalWorkMins += minutes;

      // OT calculation
      if ((isWeekOff || isPublicHoliday) && minutes >= OT_SUNDAY) {
        totalOTMins += minutes; // All hours are OT
        overtimeDays++;
        console.log(`Day ${r.day}: OT on off day (${minutes} mins)`);
      } else if (!(isWeekOff || isPublicHoliday) && minutes >= OT_WEEKDAY) {
        const otMins = minutes - FULL_DAY; // OT = hours - 8:30
        totalOTMins += otMins;
        overtimeDays++;
        console.log(`Day ${r.day}: OT on normal day (${otMins} mins)`);
      }

      // Days < 8:30
      if (
        !(isWeekOff || isPublicHoliday) &&
        minutes < FULL_DAY &&
        minutes > 0
      ) {
        daysLessThan830++;
        if (minutes > HALF_DAY_MAX && minutes < FULL_DAY) {
          shortFullDays++;
          console.log(`Day ${r.day}: Short full day (${minutes} mins)`);
        }
      }

      // Half days: 4:30 <= hours <= 5:00
      if (
        !(isWeekOff || isPublicHoliday) &&
        minutes >= HALF_DAY_MIN &&
        minutes <= HALF_DAY_MAX
      ) {
        halfDays++;
        console.log(`Day ${r.day}: Half day (${minutes} mins)`);
      }
    } else {
      // Non-off day with 0 hours
      if (!(isWeekOff || isPublicHoliday)) {
        absentWithoutWOPL++;
        absentIncludingWOPL++;
        console.log(`Day ${r.day}: Absent without PL&WO`);
      }
    }

    // Late login: After 10:30
    if (inMins !== undefined && inMins > LOGIN_CUTOFF) {
      lateLogins++;
      console.log(`Day ${r.day}: Late login (${inMins} mins)`);
    }

    // Update min/max times
    if (inMins !== undefined) {
      if (minInMins === null || inMins < minInMins) minInMins = inMins;
      if (maxInMins === null || inMins > maxInMins) maxInMins = inMins;
    }
    if (outMins !== undefined) {
      if (minOutMins === null || outMins < minOutMins) minOutMins = outMins;
      if (maxOutMins === null || outMins > maxOutMins) maxOutMins = outMins;
    }
  });

  const averageMins = workingDays > 0 ? totalWorkMins / workingDays : null;
  const compliancePercentage =
    workingDays > 0
      ? (((workingDays - absentWithoutWOPL) / workingDays) * 100).toFixed(2)
      : "0.00";

  const metrics: CalculatedMetrics = {
    workingDays,
    absentIncludingWOPL,
    plAndWO,
    absentWithoutWOPL,
    lateLogins,
    daysLessThan830,
    missedPunches,
    totalHours: totalWorkMins,
    averageHours: averageMins,
    totalOvertimeHrs: totalOTMins,
    overtimeDays,
    halfDays,
    shortFullDays,
    earliestLogin: minInMins,
    latestLogin: maxInMins,
    earliestLogout: minOutMins,
    latestLogout: maxOutMins,
    compliancePercentage: parseFloat(compliancePercentage),
  };

  console.log(`Metrics for ${employee.name}:`, {
    workingDays,
    totalHours: formatMinutes(totalWorkMins),
    totalOTHours: formatMinutes(totalOTMins),
    plAndWO,
    absentWithoutWOPL,
    compliancePercentage,
  });

  return {
    sno: employee.sno,
    empNo: employee.empNo,
    name: employee.name.replace(/[^\x00-\x7F]/g, "?"), // Sanitize name
    metrics,
    records,
  };
};
