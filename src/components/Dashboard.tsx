import React from "react";

interface DashboardProps {
  data: {
    total_avg_hours: string;
    pct_late_logins: string;
    pct_ot_days: string;
    total_employees: number;
  };
}

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
      <h3 className="text-xl font-semibold text-slate-900 mb-6">
        Company Dashboard
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm font-medium text-blue-800">Total Avg Hours</p>
          <p className="text-lg font-bold text-blue-900">
            {data.total_avg_hours}
          </p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-sm font-medium text-green-800">% Late Logins</p>
          <p className="text-lg font-bold text-green-900">
            {data.pct_late_logins}%
          </p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg">
          <p className="text-sm font-medium text-yellow-800">% OT Days</p>
          <p className="text-lg font-bold text-yellow-900">
            {data.pct_ot_days}%
          </p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <p className="text-sm font-medium text-purple-800">Total Employees</p>
          <p className="text-lg font-bold text-purple-900">
            {data.total_employees}
          </p>
        </div>
      </div>
    </div>
  );
};
