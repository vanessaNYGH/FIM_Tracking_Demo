import { useState, useEffect } from "react";
import { listPatients, stats } from "../store/storage.js";
import { useAuth } from "../state/AuthContext.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [dashboardStats, setDashboardStats] = useState({});
  const [patients, setPatients] = useState([]);
  const [timeRange, setTimeRange] = useState("6"); // 最近6个月
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    loadData();
  }, [timeRange, startDate, endDate]);

  const loadData = () => {
    const patientList = listPatients();
    const statistics = stats();
    setPatients(patientList);
    setDashboardStats(statistics);
  };

  // 基于时间范围生成月份数据
  const getMonthsRange = () => {
    const months = [];
    const today = new Date();
    
    let startDateObj;
    let endDateObj = new Date(today.getFullYear(), today.getMonth() + 1, 0); // 本月最后一天

    if (startDate && endDate) {
      // 自定义日期范围
      startDateObj = new Date(startDate);
      endDateObj = new Date(endDate);
    } else {
      // 基于时间范围选择
      const monthsBack = parseInt(timeRange);
      startDateObj = new Date(today.getFullYear(), today.getMonth() - monthsBack + 1, 1);
    }

    const current = new Date(startDateObj);
    
    while (current <= endDateObj) {
      months.push({
        year: current.getFullYear(),
        month: current.getMonth(),
        label: current.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      });
      current.setMonth(current.getMonth() + 1);
    }

    return months;
  };

  const months = getMonthsRange();

  // 计算月度数据
  const calculateMonthlyData = () => {
    const monthlyData = {};
    
    months.forEach(({ year, month, label }) => {
      // 过滤该月出院的患者
      const monthPatients = patients.filter(patient => {
        if (!patient.dischargeDate) return false;
        const dischargeDate = new Date(patient.dischargeDate);
        return dischargeDate.getFullYear() === year && 
               dischargeDate.getMonth() === month;
      });

      // 按最终项目分组
      const getFinalProgram = (patient) => {
        return patient.switchedProgramTo || patient.admittedProgram;
      };

      const hirPatients = monthPatients.filter(p => getFinalProgram(p) === "HIR");
      const ltldPatients = monthPatients.filter(p => getFinalProgram(p) === "LTLD");

      // 计算指标
      const calculateAvg = (patients, field) => {
        const validPatients = patients.filter(p => p[field] !== null && p[field] !== undefined);
        return validPatients.length ? 
          Number((validPatients.reduce((sum, p) => sum + p[field], 0) / validPatients.length).toFixed(2)) : 0;
      };

      const calculateAvgTherapyTime = (patients) => {
        const validPatients = patients.filter(p => p.therapies && p.therapies.length > 0);
        if (!validPatients.length) return 0;
        
        const totalMinutes = validPatients.reduce((sum, patient) => {
          const patientTotal = patient.therapies.reduce((therapySum, therapy) => 
            therapySum + (therapy.minutes || 0), 0
          );
          return sum + patientTotal;
        }, 0);
        
        return Number((totalMinutes / validPatients.length).toFixed(1));
      };

      monthlyData[label] = {
        hir: {
          count: hirPatients.length,
          avgLOS: calculateAvg(hirPatients, 'los'),
          avgEfficiency: calculateAvg(hirPatients, 'losEfficiency'),
          avgTherapyTime: calculateAvgTherapyTime(hirPatients),
          targetLOS: 21
        },
        ltld: {
          count: ltldPatients.length,
          avgLOS: calculateAvg(ltldPatients, 'los'),
          avgEfficiency: calculateAvg(ltldPatients, 'losEfficiency'),
          avgTherapyTime: calculateAvgTherapyTime(ltldPatients),
          targetLOS: 42
        },
        totalDischarged: monthPatients.length
      };
    });

    return monthlyData;
  };

  const monthlyData = calculateMonthlyData();
  const monthLabels = Object.keys(monthlyData);

  // 顶部统计卡片数据
  const getTopStats = () => {
    const activePatients = patients.filter(p => !p.discharged);
    const dischargedPatients = patients.filter(p => p.discharged);
    
    const avgTherapyTimeAll = () => {
      const patientsWithTherapy = patients.filter(p => p.therapies && p.therapies.length > 0);
      if (!patientsWithTherapy.length) return 0;
      
      const totalMinutes = patientsWithTherapy.reduce((sum, patient) => {
        const patientTotal = patient.therapies.reduce((therapySum, therapy) => 
          therapySum + (therapy.minutes || 0), 0
        );
        return sum + patientTotal;
      }, 0);
      
      return Number((totalMinutes / patientsWithTherapy.length).toFixed(1));
    };

    return {
      totalAdmitted: patients.length,
      totalDischarged: dischargedPatients.length,
      avgLOS: dashboardStats.avgLosDischarged || 0,
      avgEfficiency: dashboardStats.avgLosEff || 0,
      avgTherapyTime: avgTherapyTimeAll()
    };
  };

  const topStats = getTopStats();

  // 重置日期范围
  const handleResetDates = () => {
    setStartDate("");
    setEndDate("");
    setTimeRange("6");
  };

  // 获取今天的日期用于日期选择器
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* 标题和时间范围选择 */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600 mt-1">Patient statistics and performance metrics</p>
            </div>
            
            {/* 时间范围选择 */}
            <div className="mt-4 sm:mt-0 flex flex-col sm:flex-row gap-3">
              {/* 预设时间范围 */}
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="3">Last 3 Months</option>
                <option value="6">Last 6 Months</option>
                <option value="12">Last 12 Months</option>
                <option value="custom">Custom Range</option>
              </select>

              {/* 自定义日期范围 */}
              {(timeRange === "custom" || startDate || endDate) && (
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    max={endDate || today}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="Start Date"
                  />
                  <span className="flex items-center text-gray-500">to</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    min={startDate}
                    max={today}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="End Date"
                  />
                  <button
                    onClick={handleResetDates}
                    className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
                  >
                    Reset
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 顶部统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Admitted</p>
                <p className="text-2xl font-bold text-gray-900">{topStats.totalAdmitted}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Discharged</p>
                <p className="text-2xl font-bold text-gray-900">{topStats.totalDischarged}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg LOS</p>
                <p className="text-2xl font-bold text-gray-900">{topStats.avgLOS}</p>
                <p className="text-xs text-gray-500">days</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg LOS Efficiency</p>
                <p className="text-2xl font-bold text-gray-900">{topStats.avgEfficiency}</p>
                <p className="text-xs text-gray-500">FIM points/day</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg Therapy Time</p>
                <p className="text-2xl font-bold text-gray-900">{topStats.avgTherapyTime}</p>
                <p className="text-xs text-gray-500">minutes/patient</p>
              </div>
            </div>
          </div>
        </div>

        {/* 图表网格 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* LOS vs Target - HIR */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">HIR - LOS vs Target (21 days)</h3>
            <div className="space-y-3">
              {monthLabels.map(month => (
                <div key={`hir-${month}`} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 w-20">{month}</span>
                  <div className="flex-1 mx-4">
                    <div className="bg-gray-200 rounded-full h-4">
                      <div 
                        className="bg-blue-600 h-4 rounded-full"
                        style={{ width: `${Math.min((monthlyData[month].hir.avgLOS / 21) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="text-right w-20">
                    <span className="text-sm font-medium">
                      {monthlyData[month].hir.avgLOS} days
                    </span>
                    <div className={`text-xs ${monthlyData[month].hir.avgLOS > 21 ? 'text-red-600' : 'text-green-600'}`}>
                      {monthlyData[month].hir.avgLOS > 21 ? '+' : ''}{(monthlyData[month].hir.avgLOS - 21).toFixed(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* LOS vs Target - LTLD */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">LTLD - LOS vs Target (42 days)</h3>
            <div className="space-y-3">
              {monthLabels.map(month => (
                <div key={`ltld-${month}`} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 w-20">{month}</span>
                  <div className="flex-1 mx-4">
                    <div className="bg-gray-200 rounded-full h-4">
                      <div 
                        className="bg-green-600 h-4 rounded-full"
                        style={{ width: `${Math.min((monthlyData[month].ltld.avgLOS / 42) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="text-right w-20">
                    <span className="text-sm font-medium">
                      {monthlyData[month].ltld.avgLOS} days
                    </span>
                    <div className={`text-xs ${monthlyData[month].ltld.avgLOS > 42 ? 'text-red-600' : 'text-green-600'}`}>
                      {monthlyData[month].ltld.avgLOS > 42 ? '+' : ''}{(monthlyData[month].ltld.avgLOS - 42).toFixed(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 第二行图表 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Discharged Patients Count */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Discharged Patients by Program</h3>
            <div className="space-y-4">
              {monthLabels.map(month => (
                <div key={`discharge-${month}`} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 w-20">{month}</span>
                  <div className="flex-1">
                    <div className="flex h-6 rounded-lg overflow-hidden">
                      <div 
                        className="bg-blue-600"
                        style={{ width: `${monthlyData[month].hir.count > 0 ? (monthlyData[month].hir.count / monthlyData[month].totalDischarged) * 100 : 0}%` }}
                        title={`HIR: ${monthlyData[month].hir.count}`}
                      ></div>
                      <div 
                        className="bg-green-600"
                        style={{ width: `${monthlyData[month].ltld.count > 0 ? (monthlyData[month].ltld.count / monthlyData[month].totalDischarged) * 100 : 0}%` }}
                        title={`LTLD: ${monthlyData[month].ltld.count}`}
                      ></div>
                    </div>
                  </div>
                  <div className="text-right w-16">
                    <span className="text-sm font-medium">{monthlyData[month].totalDischarged}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-center space-x-4 mt-4 text-xs">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-600 rounded mr-1"></div>
                <span>HIR</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-600 rounded mr-1"></div>
                <span>LTLD</span>
              </div>
            </div>
          </div>

          {/* LOS Efficiency */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">LOS Efficiency by Program</h3>
            <div className="space-y-3">
              {monthLabels.map(month => (
                <div key={`efficiency-${month}`} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 w-20">{month}</span>
                  <div className="flex-1 flex space-x-2">
                    <div className="flex-1">
                      <div className="text-xs text-blue-600 mb-1">HIR: {monthlyData[month].hir.avgEfficiency}</div>
                      <div className="bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${Math.min((monthlyData[month].hir.avgEfficiency / 2) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="text-xs text-green-600 mb-1">LTLD: {monthlyData[month].ltld.avgEfficiency}</div>
                      <div className="bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${Math.min((monthlyData[month].ltld.avgEfficiency / 2) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 第三行图表 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Therapy Time Comparison */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Avg Therapy Time by Program</h3>
            <div className="space-y-4">
              {monthLabels.map(month => (
                <div key={`therapy-${month}`} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 w-20">{month}</span>
                  <div className="flex-1 flex space-x-1">
                    <div 
                      className="bg-blue-600 rounded-l"
                      style={{ width: `${Math.min((monthlyData[month].hir.avgTherapyTime / 300) * 100, 100)}%` }}
                      title={`HIR: ${monthlyData[month].hir.avgTherapyTime} min`}
                    >
                      <div className="text-xs text-white text-center py-1">
                        {monthlyData[month].hir.avgTherapyTime > 0 ? monthlyData[month].hir.avgTherapyTime : ''}
                      </div>
                    </div>
                    <div 
                      className="bg-green-600 rounded-r"
                      style={{ width: `${Math.min((monthlyData[month].ltld.avgTherapyTime / 300) * 100, 100)}%` }}
                      title={`LTLD: ${monthlyData[month].ltld.avgTherapyTime} min`}
                    >
                      <div className="text-xs text-white text-center py-1">
                        {monthlyData[month].ltld.avgTherapyTime > 0 ? monthlyData[month].ltld.avgTherapyTime : ''}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-center space-x-4 mt-4 text-xs">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-600 rounded mr-1"></div>
                <span>HIR</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-600 rounded mr-1"></div>
                <span>LTLD</span>
              </div>
            </div>
          </div>

          {/* Program Distribution */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Program Distribution (Total)</h3>
            <div className="flex items-center justify-center h-48">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-8">
                  <div className="text-center">
                    <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <span className="text-xl font-bold text-blue-600">
                        {patients.filter(p => p.admittedProgram === "HIR" || p.switchedProgramTo === "HIR").length}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-gray-700">HIR</span>
                  </div>
                  <div className="text-center">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <span className="text-xl font-bold text-green-600">
                        {patients.filter(p => p.admittedProgram === "LTLD" || p.switchedProgramTo === "LTLD").length}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-gray-700">LTLD</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Based on final program assignment
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 数据范围说明 */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Data based on discharge dates from {months[0]?.label} to {months[months.length - 1]?.label}
            {startDate && endDate && ` (Custom range: ${startDate} to ${endDate})`}
          </p>
        </div>
      </div>
    </div>
  );
}