import { useState } from "react";
import { insertPatient } from "../store/storage.js";
import { useAuth } from "../state/AuthContext.jsx";

export default function InsertPatient() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    mrn: "",
    firstName: "",
    lastName: "",
    admissionDate: "",
    room: "",
    admittedProgram: "",
    fimAdmission: "",
    switchedProgramTo: "",
    dischargeToGeneralSite: false,
    comments: "",
    woundFall: "",
    hostProgramRec: "",
    hostProgramSW: "",
    whiteboard: ""
  });
  const [message, setMessage] = useState({ type: "", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      // 转换数字字段
      const submitData = {
        ...formData,
        fimAdmission: formData.fimAdmission ? Number(formData.fimAdmission) : null,
        fimDischarge: null, // 新患者没有出院 FIM
        discharged: false,  // 新患者默认未出院
        dischargeDate: "",  // 新患者没有出院日期
        therapies: []       // 新患者没有治疗记录
      };

      const newPatient = insertPatient(submitData);
      
      setMessage({ 
        type: "success", 
        text: `Patient ${newPatient.firstName} ${newPatient.lastName} added successfully!` 
      });
      
      // 重置表单
      setFormData({
        mrn: "",
        firstName: "",
        lastName: "",
        admissionDate: "",
        room: "",
        admittedProgram: "",
        fimAdmission: "",
        switchedProgramTo: "",
        dischargeToGeneralSite: false,
        comments: "",
        woundFall: "",
        hostProgramRec: "",
        hostProgramSW: "",
        whiteboard: ""
      });

    } catch (error) {
      setMessage({ 
        type: "error", 
        text: error.message || "Failed to add patient" 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 获取今天的日期用于默认值
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {/* 标题 */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Add New Patient</h1>
            <p className="text-gray-600 mt-1">Enter patient information below</p>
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
                  value={formData.mrn}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Medical Record Number"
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
                  value={formData.room}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Room number"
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
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="First name"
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
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Last name"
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
                  value={formData.admissionDate}
                  onChange={handleChange}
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
                  value={formData.admittedProgram}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                >
                  <option value="">Select program</option>
                  <option value="HIR">HIR</option>
                  <option value="LTLD">LTLD</option>
                </select>
              </div>
            </div>

            {/* FIM Admission Score */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">FIM Score</h3>
              <div className="max-w-xs">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  FIM Admission Score
                </label>
                <input
                  type="number"
                  name="fimAdmission"
                  value={formData.fimAdmission}
                  onChange={handleChange}
                  min="1"
                  max="7"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="1-7"
                />
                <p className="text-xs text-gray-500 mt-1">Functional Independence Measure score at admission</p>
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
                    value={formData.comments}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="Additional comments or notes"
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
                    value={formData.woundFall}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="Wound or fall details"
                  />
                </div>
              </div>
            </div>

            {/* 提交按钮 */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => window.history.back()}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Adding Patient..." : "Add Patient"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}