import { useState, useEffect } from "react";
import { listPatients, updatePatient } from "../store/storage.js";
import { useAuth } from "../state/AuthContext.jsx";

export default function UpdatePatient() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showOnlyActive, setShowOnlyActive] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // 加载患者列表
  useEffect(() => {
    loadPatients();
  }, []);

  // 过滤患者
  useEffect(() => {
    let filtered = patients;
    
    // 应用搜索过滤
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      filtered = filtered.filter(patient =>
        patient.mrn?.toLowerCase().includes(term) ||
        patient.firstName?.toLowerCase().includes(term) ||
        patient.lastName?.toLowerCase().includes(term) ||
        patient.room?.toLowerCase().includes(term)
      );
    }
    
    // 应用活跃患者过滤
    if (showOnlyActive) {
      filtered = filtered.filter(patient => !patient.discharged);
    }
    
    setFilteredPatients(filtered);
  }, [patients, searchTerm, showOnlyActive]);

  const loadPatients = () => {
    const patientList = listPatients();
    setPatients(patientList);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handlePatientSelect = (patient) => {
    setSelectedPatient({ ...patient });
    setIsEditing(true);
    setMessage({ type: "", text: "" });
  };

  const handleCancelEdit = () => {
    setSelectedPatient(null);
    setIsEditing(false);
    setMessage({ type: "", text: "" });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSelectedPatient(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    try {
      // 转换数字字段
      const updateData = {
        ...selectedPatient,
        fimAdmission: selectedPatient.fimAdmission ? Number(selectedPatient.fimAdmission) : null,
        fimDischarge: selectedPatient.fimDischarge ? Number(selectedPatient.fimDischarge) : null,
      };

      await updatePatient(selectedPatient.id, updateData);
      
      setMessage({ 
        type: "success", 
        text: `Patient ${selectedPatient.firstName} ${selectedPatient.lastName} updated successfully!` 
      });
      
      // 重新加载患者列表
      loadPatients();
      
      // 保持在编辑模式，但可以稍后自动返回列表
      setTimeout(() => {
        // setIsEditing(false);
        // setSelectedPatient(null);
      }, 2000);

    } catch (error) {
      setMessage({ 
        type: "error", 
        text: error.message || "Failed to update patient" 
      });
    }
  };

  // 获取今天的日期用于表单限制
  const today = new Date().toISOString().split('T')[0];

  if (isEditing && selectedPatient) {
    return (
      <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            {/* 标题和返回按钮 */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Update Patient</h1>
                <p className="text-gray-600 mt-1">
                  Editing: {selectedPatient.firstName} {selectedPatient.lastName} (MRN: {selectedPatient.mrn})
                </p>
              </div>
              <button
                onClick={handleCancelEdit}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                ← Back to List
              </button>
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

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 基本信息部分 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* MRN */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    MRN *
                  </label>
                  <input
                    type="text"
                    name="mrn"
                    value={selectedPatient.mrn}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>

                {/* Room */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Room
                  </label>
                  <input
                    type="text"
                    name="room"
                    value={selectedPatient.room}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>

                {/* First Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={selectedPatient.firstName}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>

                {/* Last Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={selectedPatient.lastName}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>

                {/* Admission Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Admission Date *
                  </label>
                  <input
                    type="date"
                    name="admissionDate"
                    value={selectedPatient.admissionDate}
                    onChange={handleInputChange}
                    required
                    max={today}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>

                {/* Admitted Program */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Admitted Program *
                  </label>
                  <select
                    name="admittedProgram"
                    value={selectedPatient.admittedProgram}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  >
                    <option value="">Select program</option>
                    <option value="HIR">HIR</option>
                    <option value="LTLD">LTLD</option>
                  </select>
                </div>
              </div>

              {/* FIM Scores */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">FIM Scores</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* FIM Admission */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      FIM Admission Score
                    </label>
                    <input
                      type="number"
                      name="fimAdmission"
                      value={selectedPatient.fimAdmission || ""}
                      onChange={handleInputChange}
                      min="1"
                      max="7"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="1-7"
                    />
                  </div>

                  {/* FIM Discharge */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      FIM Discharge Score
                    </label>
                    <input
                      type="number"
                      name="fimDischarge"
                      value={selectedPatient.fimDischarge || ""}
                      onChange={handleInputChange}
                      min="1"
                      max="7"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="1-7"
                    />
                  </div>
                </div>
              </div>

              {/* Program and Discharge Information */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Program & Discharge</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Switched Program To */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Switched Program To
                    </label>
                    <select
                      name="switchedProgramTo"
                      value={selectedPatient.switchedProgramTo}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    >
                      <option value="">No transfer</option>
                      <option value="HIR">HIR</option>
                      <option value="LTLD">LTLD</option>
                    </select>
                  </div>

                  {/* Discharge to General Site */}
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="dischargeToGeneralSite"
                      checked={selectedPatient.dischargeToGeneralSite}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-700">
                      Discharge to General Site
                    </label>
                  </div>

                  {/* Discharged */}
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="discharged"
                      checked={selectedPatient.discharged}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-700">
                      Patient Discharged
                    </label>
                  </div>

                  {/* Discharge Date */}
                  {selectedPatient.discharged && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Discharge Date
                      </label>
                      <input
                        type="date"
                        name="dischargeDate"
                        value={selectedPatient.dischargeDate}
                        onChange={handleInputChange}
                        max={today}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Information */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Information</h3>
                <div className="space-y-4">
                  {/* Comments */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Comments
                    </label>
                    <textarea
                      name="comments"
                      value={selectedPatient.comments}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>

                  {/* Wound/Fall */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Wound/Fall Information
                    </label>
                    <input
                      type="text"
                      name="woundFall"
                      value={selectedPatient.woundFall}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* 提交按钮 */}
              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Update Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // 患者列表视图
  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {/* 标题 */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Update Patient</h1>
            <p className="text-gray-600 mt-1">Select a patient to update their information</p>
          </div>

          {/* 搜索和过滤 */}
          <div className="mb-6 space-y-4 sm:space-y-0 sm:flex sm:items-center sm:justify-between">
            {/* 搜索框 */}
            <div className="flex-1 max-w-md">
              <label htmlFor="search" className="sr-only">Search patients</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                </div>
                <input
                  type="text"
                  id="search"
                  value={searchTerm}
                  onChange={handleSearch}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Search by MRN, name, or room..."
                />
              </div>
            </div>

            {/* 活跃患者过滤 */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="activeOnly"
                checked={showOnlyActive}
                onChange={(e) => setShowOnlyActive(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="activeOnly" className="ml-2 block text-sm text-gray-700">
                Show only active patients
              </label>
            </div>
          </div>

          {/* 患者列表 */}
          <div className="bg-gray-50 rounded-lg border border-gray-200">
            {filteredPatients.length === 0 ? (
              <div className="text-center py-8">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No patients found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchTerm ? 'Try adjusting your search terms' : 'No patients match your current filters'}
                </p>
              </div>
            ) : (
              <div className="overflow-hidden">
                <ul className="divide-y divide-gray-200">
                  {filteredPatients.map((patient) => (
                    <li key={patient.id}>
                      <button
                        onClick={() => handlePatientSelect(patient)}
                        className="w-full text-left p-4 hover:bg-white focus:outline-none focus:bg-white transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="text-sm font-medium text-gray-900">
                                  {patient.firstName} {patient.lastName}
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                  MRN: {patient.mrn} • Room: {patient.room} • 
                                  Admitted: {patient.admissionDate} • Program: {patient.admittedProgram}
                                </p>
                              </div>
                              <div className="flex items-center space-x-2">
                                {patient.discharged && (
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                    Discharged
                                  </span>
                                )}
                                {!patient.discharged && (
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    Active
                                  </span>
                                )}
                                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                              </div>
                            </div>
                            {patient.fimAdmission && (
                              <p className="text-xs text-gray-600 mt-1">
                                FIM Admission: {patient.fimAdmission}
                                {patient.fimDischarge && ` • FIM Discharge: ${patient.fimDischarge}`}
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* 统计信息 */}
          <div className="mt-4 flex justify-between items-center text-sm text-gray-500">
            <span>Showing {filteredPatients.length} of {patients.length} patients</span>
            {showOnlyActive && (
              <span>Active patients only</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}