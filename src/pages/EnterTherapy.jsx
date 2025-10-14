import { useState, useEffect } from "react";
import { listPatients, addTherapyTime } from "../store/storage.js";
import { useAuth } from "../state/AuthContext.jsx";

export default function EnterTherapy() {
  const { user } = useAuth();
  const [activePatients, setActivePatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [therapyMinutes, setTherapyMinutes] = useState("");
  const [therapist, setTherapist] = useState(user?.username || "");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  // 加载活跃患者
  useEffect(() => {
    loadActivePatients();
  }, []);

  // 过滤患者
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredPatients(activePatients);
    } else {
      const term = searchTerm.trim().toLowerCase();
      const filtered = activePatients.filter(patient =>
        patient.mrn?.toLowerCase().includes(term) ||
        patient.firstName?.toLowerCase().includes(term) ||
        patient.lastName?.toLowerCase().includes(term) ||
        `${patient.firstName} ${patient.lastName}`.toLowerCase().includes(term)
      );
      setFilteredPatients(filtered);
    }
  }, [activePatients, searchTerm]);

  const loadActivePatients = () => {
    const patients = listPatients({ onlyActive: true });
    setActivePatients(patients);
    setFilteredPatients(patients);
  };

  // 生成当前月份的日期数组
  const getDaysInMonth = () => {
    const days = [];
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const today = new Date().toISOString().split('T')[0];
    
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(currentYear, currentMonth, day);
      const dateString = date.toISOString().split('T')[0];
      const isToday = dateString === today;
      const isFuture = date > new Date();
      
      days.push({
        date: dateString,
        day: day,
        isToday,
        isFuture,
        dayOfWeek: date.getDay() // 0 = Sunday, 6 = Saturday
      });
    }
    
    return days;
  };

  const daysInMonth = getDaysInMonth();

  // 月份导航
  const navigateMonth = (direction) => {
    if (direction === 'prev') {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    } else {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!selectedPatient) {
      setMessage({ type: "error", text: "Please select a patient" });
      return;
    }

    if (!therapyMinutes || therapyMinutes <= 0) {
      setMessage({ type: "error", text: "Please enter valid therapy minutes" });
      return;
    }

    try {
      await addTherapyTime(selectedPatient.id, {
        date: selectedDate,
        minutes: Number(therapyMinutes),
        therapist: therapist.trim() || user?.username || "Unknown"
      });

      setMessage({ 
        type: "success", 
        text: `Therapy time recorded for ${selectedPatient.firstName} ${selectedPatient.lastName} on ${selectedDate}` 
      });

      // 重置表单
      setTherapyMinutes("");
      setTherapist(user?.username || "");
      
      // 重新加载患者数据以更新治疗记录
      loadActivePatients();

    } catch (error) {
      setMessage({ 
        type: "error", 
        text: error.message || "Failed to record therapy time" 
      });
    }
  };

  // 获取患者在某天的总治疗时间
  const getPatientTherapyForDate = (patient, date) => {
    if (!patient.therapies) return 0;
    return patient.therapies
      .filter(therapy => therapy.date === date)
      .reduce((total, therapy) => total + (therapy.minutes || 0), 0);
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {/* 标题 */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Enter Therapy Time</h1>
            <p className="text-gray-600 mt-1">Record therapy minutes for active patients</p>
          </div>

          {/* 消息显示 */}
          {message.text && (
            <div className={`mb-6 p-4 rounded-lg ${
              message.type === "success" 
                ? "bg-green-50 border border-green-200 text-green-800" 
                : "bg-red-50 border border-red-200 text-red-800"
            }`}>
              {message.text}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 左侧：患者列表和输入表单 */}
            <div className="lg:col-span-1 space-y-6">
              {/* 患者搜索 */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Select Patient</h3>
                
                {/* 搜索框 */}
                <div className="mb-4">
                  <label htmlFor="patientSearch" className="sr-only">Search patients</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      id="patientSearch"
                      value={searchTerm}
                      onChange={handleSearch}
                      className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="Search by MRN or name..."
                    />
                    {searchTerm && (
                      <button
                        onClick={clearSearch}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      >
                        <svg className="h-4 w-4 text-gray-400 hover:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Search by MRN, first name, or last name
                  </p>
                </div>

                {/* 患者列表 */}
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {filteredPatients.length === 0 ? (
                    <div className="text-center py-4">
                      <svg className="mx-auto h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-sm text-gray-500 mt-2">
                        {searchTerm ? 'No patients found matching your search' : 'No active patients found'}
                      </p>
                      {searchTerm && (
                        <button
                          onClick={clearSearch}
                          className="text-xs text-blue-600 hover:text-blue-800 mt-1"
                        >
                          Clear search
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      {/* 搜索结果统计 */}
                      <div className="flex justify-between items-center text-xs text-gray-500 mb-2 px-1">
                        <span>
                          Showing {filteredPatients.length} of {activePatients.length} patients
                        </span>
                        {searchTerm && (
                          <button
                            onClick={clearSearch}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      {/* 患者列表 */}
                      {filteredPatients.map(patient => (
                        <button
                          key={patient.id}
                          onClick={() => setSelectedPatient(patient)}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            selectedPatient?.id === patient.id
                              ? "bg-blue-50 border-blue-200 ring-2 ring-blue-200"
                              : "bg-white border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900 text-sm">
                                {patient.firstName} {patient.lastName}
                              </h4>
                              <p className="text-xs text-gray-500 mt-1">
                                MRN: {patient.mrn} • Room: {patient.room}
                              </p>
                              <p className="text-xs text-gray-500">
                                Admitted: {patient.admissionDate}
                              </p>
                              {/* 显示今日治疗时间 */}
                              {getPatientTherapyForDate(patient, selectedDate) > 0 && (
                                <p className="text-xs text-green-600 mt-1">
                                  Today: {getPatientTherapyForDate(patient, selectedDate)} minutes
                                </p>
                              )}
                            </div>
                            {selectedPatient?.id === patient.id && (
                              <svg className="h-5 w-5 text-blue-600 flex-shrink-0 ml-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              </div>

              {/* 治疗时间录入表单 */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  {selectedPatient ? `Record for ${selectedPatient.firstName}` : 'Record Therapy Time'}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* 日期选择 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      required
                    />
                  </div>

                  {/* 治疗分钟数 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Therapy Minutes *
                    </label>
                    <input
                      type="number"
                      value={therapyMinutes}
                      onChange={(e) => setTherapyMinutes(e.target.value)}
                      min="1"
                      max="480" // 8 hours max
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="Enter minutes"
                      required
                    />
                  </div>

                  {/* 治疗师 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Therapist
                    </label>
                    <input
                      type="text"
                      value={therapist}
                      onChange={(e) => setTherapist(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="Therapist name"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!selectedPatient}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                  >
                    {selectedPatient 
                      ? `Record for ${selectedPatient.firstName}`
                      : 'Select Patient First'
                    }
                  </button>
                </form>
              </div>
            </div>

            {/* 右侧：日历视图（保持不变） */}
            <div className="lg:col-span-2">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                {/* 月份导航 */}
                <div className="flex items-center justify-between mb-6">
                  <button
                    onClick={() => navigateMonth('prev')}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <svg className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  
                  <h2 className="text-xl font-bold text-gray-900">
                    {monthNames[currentMonth]} {currentYear}
                  </h2>
                  
                  <button
                    onClick={() => navigateMonth('next')}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <svg className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>

                {/* 星期标题 */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {dayNames.map(day => (
                    <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                      {day}
                    </div>
                  ))}
                </div>

                {/* 日历网格 */}
                <div className="grid grid-cols-7 gap-1">
                  {daysInMonth.map(dayInfo => {
                    const therapyMinutes = selectedPatient 
                      ? getPatientTherapyForDate(selectedPatient, dayInfo.date)
                      : 0;
                    
                    return (
                      <div
                        key={dayInfo.date}
                        className={`
                          min-h-20 p-2 border rounded-lg text-sm
                          ${dayInfo.isToday ? 'bg-blue-50 border-blue-200' : 'border-gray-200'}
                          ${dayInfo.isFuture ? 'bg-gray-50 text-gray-400' : 'bg-white'}
                          ${dayInfo.dayOfWeek === 0 || dayInfo.dayOfWeek === 6 ? 'bg-gray-25' : ''}
                          ${selectedDate === dayInfo.date ? 'ring-2 ring-blue-500' : ''}
                        `}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className={`
                            font-medium
                            ${dayInfo.isToday ? 'text-blue-600' : 'text-gray-900'}
                            ${dayInfo.isFuture ? 'text-gray-400' : ''}
                          `}>
                            {dayInfo.day}
                          </span>
                          {therapyMinutes > 0 && (
                            <span className="text-xs bg-green-100 text-green-800 px-1 rounded">
                              {therapyMinutes}m
                            </span>
                          )}
                        </div>
                        
                        {/* 点击日期快速选择 */}
                        {!dayInfo.isFuture && (
                          <button
                            onClick={() => setSelectedDate(dayInfo.date)}
                            className="w-full text-left text-xs text-gray-600 hover:text-blue-600 mt-1"
                          >
                            Select
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* 图例 */}
                <div className="mt-4 flex items-center justify-center space-x-4 text-xs text-gray-500">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-blue-50 border border-blue-200 rounded mr-1"></div>
                    Today
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-100 rounded mr-1"></div>
                    Therapy Recorded
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-gray-50 rounded mr-1"></div>
                    Future Date
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}