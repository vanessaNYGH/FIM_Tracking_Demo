// storage.js — Extended schema + derived metrics for dashboard

export const KEYS = {
    users: "users",
    patients: "patients"
  };
  
  // ---------- Startup: seed from JSON (first load only) ----------
  export async function bootstrapIfEmpty() {
    if (!localStorage.getItem(KEYS.users)) {
      const resU = await fetch("/data/users.json");
      const users = await resU.json();
      localStorage.setItem(KEYS.users, JSON.stringify(users));
    }
    if (!localStorage.getItem(KEYS.patients)) {
      const resP = await fetch("/data/patients.json");
      const patients = await resP.json();
      // Normalize everything on first import
      const normalized = patients.map(normalizePatient);
      localStorage.setItem(KEYS.patients, JSON.stringify(normalized));
    } else {
      // Migration path for older records (ensure new fields exist)
      const list = readPatients().map(normalizePatient);
      writePatients(list);
    }
  }
  

// ---------- Internal helpers ----------
function readPatients() {
  return JSON.parse(localStorage.getItem(KEYS.patients) || "[]");
}
function writePatients(list) {
  localStorage.setItem(KEYS.patients, JSON.stringify(list));
}

function daysBetween(d1, d2) {
  const a = new Date(d1);
  const b = new Date(d2);
  const ms = b.getTime() - a.getTime();
  const days = Math.ceil(ms / (1000 * 60 * 60 * 24));
  return Math.max(1, days);
}

function computeDerived(p) {
  const today = new Date().toISOString().slice(0,10);
  const endDate = p.discharged && p.dischargeDate ? p.dischargeDate : today;

  // los: only if admissionDate is valid
  let los = null;
  if (p.admissionDate) {
    try { los = daysBetween(p.admissionDate, endDate); } catch { los = null; }
  }

  // fim gain & efficiency
  const hasAdmissions = typeof p.fimAdmission === "number";
  const hasDischarge = typeof p.fimDischarge === "number";
  let losEfficiency = null;
  if (hasAdmissions && hasDischarge && los && los > 0) {
    const fimGain = (p.fimDischarge - p.fimAdmission);
    losEfficiency = Number((fimGain / los).toFixed(2));
  }

  return { los, losEfficiency };
}

function normalizePatient(p) {
  const base = {
    id: p.id ?? crypto.randomUUID(),
    mrn: String(p.mrn ?? "").trim(),
    firstName: String(p.firstName ?? "").trim(),
    lastName: String(p.lastName ?? "").trim(),
    admissionDate: p.admissionDate ?? "",
    room: String(p.room ?? "").trim(),
    admittedProgram: p.admittedProgram === "HIR" || p.admittedProgram === "LTLD" ? p.admittedProgram : "",
    fimAdmission: typeof p.fimAdmission === "number" ? p.fimAdmission : null,
    switchedProgramTo: (p.switchedProgramTo === "HIR" || p.switchedProgramTo === "LTLD") ? p.switchedProgramTo : "",
    dischargeToGeneralSite: !!p.dischargeToGeneralSite,
    fimDischarge: typeof p.fimDischarge === "number" ? p.fimDischarge : null,
    dischargeDate: p.dischargeDate ?? "",
    discharged: !!p.discharged,
    comments: p.comments ?? "",
    woundFall: p.woundFall ?? "",
    hostProgramRec: p.hostProgramRec ?? "",
    hostProgramSW: p.hostProgramSW ?? "",
    whiteboard: p.whiteboard ?? "",
    therapies: Array.isArray(p.therapies) ? p.therapies : []
  };

  const derived = computeDerived(base);
  return { ...base, ...derived };
}

// ---------- Queries ----------
export function listPatients({ onlyActive=false, q="" } = {}) {
  let list = readPatients().map(normalizePatient);
  if (onlyActive) list = list.filter(p => !p.discharged);

  if (q) {
    const s = q.trim().toLowerCase();
    list = list.filter(p =>
      p.mrn?.toLowerCase().includes(s) ||
      p.firstName?.toLowerCase().includes(s) ||
      p.lastName?.toLowerCase().includes(s) ||
      p.room?.toLowerCase().includes(s) ||
      p.admittedProgram?.toLowerCase().includes(s) ||
      p.switchedProgramTo?.toLowerCase().includes(s)
    );
  }
  return list.sort((a,b)=>(b.admissionDate||"").localeCompare(a.admissionDate||""));
}

// ---------- Mutations ----------
export function insertPatient(p) {
  const list = readPatients();
  if (list.find(x => x.mrn === p.mrn && !x.discharged)) {
    throw new Error("An active (non-discharged) patient with the same MRN already exists.");
  }
  const rec = normalizePatient({
    ...p,
    id: crypto.randomUUID(),
    discharged: !!p.discharged,
    therapies: p.therapies || []
  });
  list.push(rec);
  writePatients(list);
  return rec;
}

export function updatePatient(id, patch) {
  const list = readPatients();
  const idx = list.findIndex(x => x.id === id);
  if (idx < 0) throw new Error("Patient not found");
  const merged = { ...list[idx], ...patch };
  list[idx] = normalizePatient(merged);
  writePatients(list);
  return list[idx];
}

export function deletePatient(id) {
  const list = readPatients();
  const idx = list.findIndex(x => x.id === id);
  if (idx < 0) throw new Error("Patient not found");
  list.splice(idx, 1);
  writePatients(list);
}

export function addTherapyTime(id, entry) {
  const list = readPatients();
  const idx = list.findIndex(x => x.id === id);
  if (idx < 0) throw new Error("Patient not found");
  if (list[idx].discharged) throw new Error("Patient already discharged");

  const therapy = {
    date: entry.date,
    minutes: Number(entry.minutes || 0),
    therapist: entry.therapist || ""
  };
  const merged = { ...list[idx], therapies: [...(list[idx].therapies||[]), therapy] };
  list[idx] = normalizePatient(merged);
  writePatients(list);
  return therapy;
}

// ---------- Dashboard stats ----------
export function stats() {
  const list = readPatients().map(normalizePatient);
  const active = list.filter(x => !x.discharged);
  const discharged = list.filter(x => x.discharged);

  const today = new Date().toISOString().slice(0,10);
  const todayMins = list.flatMap(x => x.therapies || [])
    .filter(t => t.date === today)
    .reduce((s,t)=>s + (t.minutes||0), 0);

  // Example aggregations you can chart later:
  const avgLosActive = avg(active.map(p => p.los).filter(isNum));
  const avgLosDischarged = avg(discharged.map(p => p.los).filter(isNum));
  const avgLosEff = avg(list.map(p => p.losEfficiency).filter(isNum));
  const fimGainAvg = avg(list
    .map(p => (typeof p.fimAdmission === "number" && typeof p.fimDischarge === "number")
      ? (p.fimDischarge - p.fimAdmission) : null)
    .filter(isNum)
  );

  return {
    total: list.length,
    active: active.length,
    discharged: discharged.length,
    todayMins,
    avgLosActive,
    avgLosDischarged,
    avgLosEff,
    fimGainAvg
  };
}

function avg(arr) { return arr.length ? Number((arr.reduce((a,b)=>a+b,0) / arr.length).toFixed(2)) : null; }
function isNum(x) { return typeof x === "number" && isFinite(x); }
