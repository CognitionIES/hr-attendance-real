import * as XLSX from "xlsx";
import { EmployeeData, AttendanceRecord } from "../types/attendance";

const parseNumeric = (value: unknown): number | undefined => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const num = parseFloat(value.trim());
    return isNaN(num) ? undefined : num;
  }
  return undefined;
};

export const parseExcelFile = (
  file: File,
  holidayDays: number[],
  weekOffDays: number[]
): Promise<EmployeeData[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        // Validate file size
        if (file.size > 10 * 1024 * 1024) {
          throw new Error("File size exceeds 10MB limit");
        }

        console.log(`Parsing Excel file: ${file.name}`);
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array", raw: true });
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) throw new Error("No sheet found");
        if (workbook.SheetNames.length > 1) {
          console.warn(
            `Multiple sheets detected; only processing "${sheetName}"`
          );
        }

        const worksheet = workbook.Sheets[sheetName];
        const rows: (string | number)[][] = XLSX.utils.sheet_to_json(
          worksheet,
          { header: 1, raw: true }
        );

        if (rows.length < 4) {
          throw new Error(
            "Excel file is empty or missing required data rows (S.No, Emp No, Name, In, Out, Working Hours)"
          );
        }

        const header = rows[0] as string[];
        const dayCols = header.slice(4); // From day 1 onwards
        const days: { day: number; dow: string }[] = dayCols.map((col, idx) => {
          const match = col.toString().match(/(\d{1,2})\s+(\w+)/);
          if (!match)
            throw new Error(
              `Invalid header column at index ${idx + 4}: ${col}`
            );
          const day = parseInt(match[1], 10);
          if (day < 1 || day > 31)
            throw new Error(`Invalid day number in header: ${day}`);
          return { day, dow: match[2] };
        });

        if (days.length < 28 || days.length > 31) {
          throw new Error(`Expected 28-31 day columns, found ${days.length}`);
        }

        // Default to Sundays if no week offs specified
        const defaultWeekOffs =
          weekOffDays.length === 0
            ? days.filter((d) => d.dow === "Sun").map((d) => d.day)
            : weekOffDays;
        const uniqueWeekOffs = [
          ...new Set(defaultWeekOffs.filter((d) => d >= 1 && d <= 31)),
        ];
        const uniqueHolidays = [
          ...new Set(holidayDays.filter((d) => d >= 1 && d <= 31)),
        ];
        const offDays = new Set([...uniqueWeekOffs, ...uniqueHolidays]);

        console.log(`Week offs: ${uniqueWeekOffs.join(", ") || "none"}`);
        console.log(`Public holidays: ${uniqueHolidays.join(", ") || "none"}`);
        console.log(
          `Off days (combined): ${[...offDays].join(", ") || "none"}`
        );

        const employees: EmployeeData[] = [];
        for (let i = 1; i < rows.length; i += 3) {
          const inRow = rows[i];
          if (!inRow || typeof inRow[2] !== "string" || !inRow[2].trim()) {
            console.warn(`Skipping row ${i + 1}: Missing or invalid Name`);
            continue;
          }
          if (!rows[i + 1] || !rows[i + 2]) {
            console.warn(
              `Skipping employee at row ${
                i + 1
              }: Missing Out or Working Hours row`
            );
            continue;
          }

          const sno = parseInt(inRow[0]?.toString() || "0");
          const empNo = inRow[1]?.toString() || "";
          const name = inRow[2]?.toString() || "";

          const records: AttendanceRecord[] = days.map(({ day, }, idx) => {
            const colIdx = 4 + idx;
            const inFrac = parseNumeric(inRow[colIdx]);
            const outRow = rows[i + 1];
            const outFrac = outRow ? parseNumeric(outRow[colIdx]) : undefined;
            const workRow = rows[i + 2];
            const workingFrac = workRow
              ? parseNumeric(workRow[colIdx])
              : undefined;

            const inMins =
              inFrac !== undefined && inFrac >= 0 && inFrac <= 1
                ? Math.round(inFrac * 24 * 60 * 1000) / 1000
                : undefined;
            const outMins =
              outFrac !== undefined && outFrac >= 0 && outFrac <= 1
                ? Math.round(outFrac * 24 * 60 * 1000) / 1000
                : undefined;
            const workMins =
              workingFrac !== undefined && workingFrac >= 0 && workingFrac <= 1
                ? Math.round(workingFrac * 24 * 60 * 1000) / 1000
                : undefined;

            if (inFrac !== undefined && (inFrac < 0 || inFrac > 1)) {
              console.warn(
                `Invalid In time on day ${day} for ${name}: ${inFrac}`
              );
            }
            if (outFrac !== undefined && (outFrac < 0 || outFrac > 1)) {
              console.warn(
                `Invalid Out time on day ${day} for ${name}: ${outFrac}`
              );
            }
            if (
              workingFrac !== undefined &&
              (workingFrac < 0 || workingFrac > 1)
            ) {
              console.warn(
                `Invalid Working Hours on day ${day} for ${name}: ${workingFrac}`
              );
            }

            return {
              day,
              inMins,
              outMins,
              workMins,
              inFrac,
              outFrac,
              workingFrac,
              isWeekOff: uniqueWeekOffs.includes(day),
              isPublicHoliday: uniqueHolidays.includes(day),
            };
          });

          employees.push({ sno, empNo, name, records });
        }

        if (employees.length === 0)
          throw new Error("No valid employee data found");
        console.log(`Successfully parsed ${employees.length} employees`);
        resolve(employees);
      } catch (error) {
        const errMsg = `Failed to parse Excel: ${error}`;
        console.error(errMsg);
        reject(new Error(errMsg));
      }
    };

    reader.onerror = () => {
      const errMsg = "Failed to read file";
      console.error(errMsg);
      reject(new Error(errMsg));
    };
    reader.readAsArrayBuffer(file);
  });
};
