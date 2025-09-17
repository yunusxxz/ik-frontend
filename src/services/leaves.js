import api from "./api";

// Backend'den gelen izin durumları
export const LeaveStatus = { 
  OnOnayBekliyor: 1,    // Ön onay bekliyor
  OnayBekliyor: 2,      // Onay bekliyor  
  Onaylandi: 3,         // Onaylandı
  Reddedildi: 4         // Reddedildi
};

// İzin türleri
export const LeaveTypes = {
  2: "Yıllık İzin",
  3: "Hastalık İzni", 
  4: "Ücretsiz İzin",
  5: "Ölüm İzni"
};

// Kendi izin taleplerimi getir
export async function listMine() {
  const res = await api.get("/LeaveRequest/GetMyLeaveRequestDetails");
  return res?.data?.data ?? res?.data?.Data ?? [];
}

// Kendi geçmiş izin taleplerimi getir
export async function listMyPast() {
  const res = await api.get("/LeaveRequest/GetMyPastLeaveRequestDetails");
  return res?.data?.data ?? res?.data?.Data ?? [];
}

// Tüm izin taleplerini getir (admin için)
export async function listAll() {
  const res = await api.get("/LeaveRequest/GetLeaveRequestDetails");
  return res?.data?.data ?? res?.data?.Data ?? [];
}

// Yönetici olarak alt çalışanların izin taleplerini getir
export async function listByManagerId(leaveRequestStatusId) {
  const res = await api.get("/LeaveRequest/GetLeaveRequestDetailsByManagerId", { 
    params: { leaveRequestStatusId } 
  });
  return res?.data?.data ?? res?.data?.Data ?? [];
}

// Kendi izin bakiyelerimi getir
export async function listMyBalances() {
  const res = await api.get("/LeaveBalance/GetMyLeaveBalances");
  return res?.data?.data ?? res?.data?.Data ?? [];
}

// Tüm izin bakiyelerini getir (admin için)
export async function listAllBalances() {
  const res = await api.get("/LeaveBalance/GetAllLeaveBalanceDetails");
  return res?.data?.data ?? res?.data?.Data ?? [];
}

// Alt çalışanların izin bakiyelerini getir
export async function listSubordinatesBalances() {
  // Backend route casing: [HttpGet("getsubordinatesbalances")] → use exact path
  const res = await api.get("/LeaveBalance/getsubordinatesbalances");
  return res?.data?.data ?? res?.data?.Data ?? [];
}
function toISO(d){
  if (!d) return d;
  const x = typeof d === "string" && d.length===10 ? new Date(`${d}T00:00:00`) : new Date(d);
  return isNaN(x.getTime()) ? d : x.toISOString();
}
export async function createLeave({ leaveTypeId, startDate, endDate, reason }) {
  const payload = {
    leaveTypeId: Number(leaveTypeId),
    startDate: toISO(startDate),
    endDate:   toISO(endDate),
    reason: reason || ""
  };
  const res = await api.post("/LeaveRequest/add", payload);
  return res?.data;
}
export async function preApprove(id) {
  const res = await api.put("/LeaveRequest/PreApproveLeaveRequest", null, { params: { leaveRequestId: Number(id) } });
  return res?.data;
}
export async function approve(id) {
  const res = await api.put("/LeaveRequest/ApproveLeaveRequest", null, { params: { leaveRequestId: Number(id) } });
  return res?.data;
}
// Ön reddet (varsa)
export async function preReject(id) {
  const res = await api.put("/LeaveRequest/PreRejectLeaveRequest", null, { params: { leaveRequestId: Number(id) } });
  return res?.data;
}
// Düz reddet (varsa)
export async function reject(id) {
  const res = await api.put("/LeaveRequest/RejectLeaveRequest", null, { params: { leaveRequestId: Number(id) } });
  return res?.data;
}
export async function updateLeave({ id, leaveTypeId, leaveStatusId, startDate, endDate, reason }) {
  const payload = {
    id: Number(id),
    leaveTypeId: Number(leaveTypeId),
    leaveStatusId: Number(leaveStatusId),
    startDate: toISO(startDate),
    endDate:   toISO(endDate),
    reason: reason || ""
  };
  const res = await api.put("/LeaveRequest/update", payload);
  return res?.data;
}

// İzin bakiyesi ekle
export async function createLeaveBalance({ employeeId, leaveTypeId, totalDays, usedDays }) {
  const payload = {
    employeeId: Number(employeeId),
    leaveTypeId: Number(leaveTypeId),
    totalDays: Number(totalDays),
    usedDays: Number(usedDays)
  };
  const res = await api.post("/LeaveBalance/add", payload);
  return res?.data;
}

// İzin bakiyesi güncelle
export async function updateLeaveBalance({ id, leaveTypeId, totalDays, usedDays }) {
  const payload = {
    id: Number(id),
    leaveTypeId: Number(leaveTypeId),
    totalDays: Number(totalDays),
    usedDays: Number(usedDays)
  };
  const res = await api.put("/LeaveBalance/update", payload);
  return res?.data;
}

// İzin bakiyesi sil
export async function deleteLeaveBalance({ id, leaveTypeId, totalDays, usedDays }) {
  const payload = {
    id: Number(id),
    leaveTypeId: Number(leaveTypeId),
    totalDays: Number(totalDays),
    usedDays: Number(usedDays)
  };
  const res = await api.post("/LeaveBalance/delete", payload);
  return res?.data;
}
export function splitByDate(items) {
  const today = new Date();
  const past = []; const future = [];
  for(const it of items){
    const end = new Date(it.endDate || it.EndDate || it.end_date);
    if (!isNaN(end.getTime()) && end < new Date(today.toDateString())) past.push(it);
    else future.push(it);
  }
  return { past, future };
}