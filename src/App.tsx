import { useState, useCallback } from "react";
import { parseExcelFile } from "./utils/excelParser";
import { calculateEmployeeMetrics } from "./utils/attendanceCalculator";
import { createHRPDF } from "./utils/excelExporter";

import { EmployeeData, EmployeeSummary } from "./types/attendance";
import { SummaryTable } from "./components/SummaryTable";
import { Dashboard } from "./components/Dashboard";
import { FileText, Upload, Calendar } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import { formatMinutes } from "./utils/timeUtils";
import "react-toastify/dist/ReactToastify.css";
import { createHRSummarySheet } from "./utils/pdfExporter";

function App() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [holidays, setHolidays] = useState<string>("");
  const [weekOffs, setWeekOffs] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [summaries, setSummaries] = useState<EmployeeSummary[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const processExcelFile = useCallback(async () => {
    if (!originalFile) {
      toast.error("Please upload an Excel file first");
      return;
    }

    // Validate file type
    if (!originalFile.name.match(/\.(xlsx|xls)$/)) {
      toast.error("Only .xlsx or .xls files are supported");
      console.error(`Invalid file type: ${originalFile.name}`);
      return;
    }

    // Validate holidays
    const holidayDays = holidays
      .split(",")
      .map((d) => parseInt(d.trim(), 10))
      .filter((d) => !isNaN(d) && d >= 1 && d <= 31);
    const uniqueHolidays = [...new Set(holidayDays)];
    if (uniqueHolidays.length !== holidayDays.length) {
      toast.warn(
        "Duplicate or invalid holiday days detected; using unique valid days"
      );
      console.warn(`Holidays input: ${holidays}, using: ${uniqueHolidays}`);
    }
    if (holidays.trim() === "") {
      toast.info("No public holidays specified");
    }

    // Validate week offs
    const weekOffDays = weekOffs
      .split(",")
      .map((d) => parseInt(d.trim(), 10))
      .filter((d) => !isNaN(d) && d >= 1 && d <= 31);
    const uniqueWeekOffs = [...new Set(weekOffDays)];
    if (uniqueWeekOffs.length !== weekOffDays.length) {
      toast.warn(
        "Duplicate or invalid week off days detected; using unique valid days"
      );
      console.warn(`Week offs input: ${weekOffs}, using: ${uniqueWeekOffs}`);
    }
    if (weekOffs.trim() === "") {
      toast.info("No week offs specified; assuming Sundays");
    }

    // Validate date range
    if (startDate && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      toast.error("Invalid start date format (use YYYY-MM-DD)");
      console.error(`Invalid start date: ${startDate}`);
      return;
    }
    if (endDate && !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      toast.error("Invalid end date format (use YYYY-MM-DD)");
      console.error(`Invalid end date: ${endDate}`);
      return;
    }
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      toast.error("Start date must be before or equal to end date");
      console.error(`Start date ${startDate} is after end date ${endDate}`);
      return;
    }

    setIsProcessing(true);
    setErrorMessage("");
    try {
      console.log("Starting Excel file parsing...");
      const employees: EmployeeData[] = await parseExcelFile(
        originalFile,
        uniqueHolidays,
        uniqueWeekOffs
      );
      console.log(`Parsed ${employees.length} employees`);

      const calculatedSummaries = employees.map((employee) =>
        calculateEmployeeMetrics(employee, startDate, endDate)
      );
      console.log("Calculations completed");

      setSummaries(calculatedSummaries);
      toast.success("Report generated successfully");
    } catch (error) {
      const errMsg = (error as Error).message;
      setErrorMessage(errMsg);
      toast.error(errMsg);
      console.error("Error processing Excel file:", errMsg);
    } finally {
      setIsProcessing(false);
    }
  }, [originalFile, holidays, weekOffs, startDate, endDate]);

  const downloadExcel = useCallback(async () => {
    if (summaries.length === 0) {
      toast.error("No data to export");
      console.error("Download Excel attempted with no summaries");
      return;
    }
    try {
      const blob = await createHRSummarySheet(summaries);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "HR_Attendance_Summary.xlsx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Excel file downloaded successfully");
      console.log("Excel file generated and downloaded");
    } catch (error) {
      toast.error("Failed to generate Excel file");
      console.error("Error generating Excel file:", error);
    }
  }, [summaries]);

  const downloadPDF = useCallback(async () => {
    if (summaries.length === 0) {
      toast.error("No data to export");
      console.error("Download PDF attempted with no summaries");
      return;
    }
    try {
      const dashboardData = calculateDashboard(summaries);
      const blob = await createHRPDF(summaries, dashboardData);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "HR_Attendance_Summary.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("PDF file downloaded successfully");
      console.log("PDF file generated and downloaded");
    } catch (error) {
      toast.error("Failed to generate PDF file");
      console.error("Error generating PDF file:", error);
    }
  }, [summaries]);

  const calculateDashboard = (summaries: EmployeeSummary[]) => {
    const activeEmployees = summaries.filter((s) => s.metrics.workingDays > 0);
    const totalWorkingDays = activeEmployees.reduce(
      (sum, s) => sum + s.metrics.workingDays,
      0
    );
    const totalHours = activeEmployees.reduce(
      (sum, s) => sum + s.metrics.totalHours,
      0
    );
    const totalLateLogins = activeEmployees.reduce(
      (sum, s) => sum + s.metrics.lateLogins,
      0
    );
    const totalOTDays = activeEmployees.reduce(
      (sum, s) => sum + s.metrics.overtimeDays,
      0
    );

    return {
      total_avg_hours: formatMinutes(
        totalWorkingDays > 0 ? totalHours / totalWorkingDays : null
      ),
      pct_late_logins:
        totalWorkingDays > 0
          ? ((totalLateLogins / totalWorkingDays) * 100).toFixed(2)
          : "0.00",
      pct_ot_days:
        totalWorkingDays > 0
          ? ((totalOTDays / totalWorkingDays) * 100).toFixed(2)
          : "0.00",
      total_employees: activeEmployees.length,
    };
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-6">
          HR Attendance Analyzer
        </h1>
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Upload Excel File
              </label>
              <div className="flex items-center border border-gray-300 rounded-md p-2">
                <Upload className="h-5 w-5 text-gray-500 mr-2" />
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => setOriginalFile(e.target.files?.[0] || null)}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Public Holidays (e.g., 15,26)
                <span
                  className="ml-1 text-gray-500"
                  title="Enter comma-separated day numbers (1-31)"
                >
                  ⓘ
                </span>
              </label>
              <div className="flex items-center border border-gray-300 rounded-md p-2">
                <Calendar className="h-5 w-5 text-gray-500 mr-2" />
                <input
                  type="text"
                  value={holidays}
                  onChange={(e) => setHolidays(e.target.value)}
                  placeholder="e.g., 15,26"
                  className="w-full focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Week Offs (e.g., 3,10,17,24,31)
                <span
                  className="ml-1 text-gray-500"
                  title="Enter comma-separated day numbers (1-31) for week offs"
                >
                  ⓘ
                </span>
              </label>
              <div className="flex items-center border border-gray-300 rounded-md p-2">
                <Calendar className="h-5 w-5 text-gray-500 mr-2" />
                <input
                  type="text"
                  value={weekOffs}
                  onChange={(e) => setWeekOffs(e.target.value)}
                  placeholder="e.g., 3,10,17,24,31"
                  className="w-full focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date Range (Optional)
              </label>
              <div className="flex space-x-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2"
                />
                <span className="self-center">to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2"
                />
              </div>
            </div>
          </div>
          <button
            onClick={processExcelFile}
            disabled={!originalFile || isProcessing}
            className={`w-full py-2 px-4 rounded-md text-white font-medium ${
              originalFile && !isProcessing
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            {isProcessing ? "Processing..." : "Generate Report"}
          </button>
        </div>
        {errorMessage && (
          <div className="bg-red-100 text-red-700 p-4 rounded-md mb-6">
            {errorMessage}
          </div>
        )}
        {summaries.length > 0 && (
          <div className="space-y-6">
            <Dashboard data={calculateDashboard(summaries)} />
            <SummaryTable summaries={summaries} />
            <div className="flex space-x-4">
              <button
                onClick={downloadExcel}
                className="flex-1 py-2 px-4 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                <FileText className="inline h-5 w-5 mr-2" />
                Download Excel
              </button>
              <button
                onClick={downloadPDF}
                className="flex-1 py-2 px-4 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                <FileText className="inline h-5 w-5 mr-2" />
                Download PDF
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
