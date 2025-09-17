import { getEmployeeIdFromToken } from "../utils/auth";
import api from "./api";
import * as XLSX from "xlsx";

function toYMD(value) {
  if (!value) return "";
  if (typeof value === "string") {
    if (value.includes("T")) return value.split("T")[0];
    if (value.length >= 10) return value.slice(0, 10);
  }
  try {
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  } catch {}
  return String(value);
}

function splitFullName(full) {
  const s = String(full || "").trim().split(/\s+/);
  if (s.length === 0) return { name: "", surname: "" };
  if (s.length === 1) return { name: s[0], surname: "" };
  const surname = s.pop();
  return { name: s.join(" "), surname };
}

function generateIdentityNumber(existing=[]) {
  let id; let tries = 0;
  do {
    id = "1" + Math.floor(Math.random()*10**10).toString().padStart(10, "0");
    tries++;
  } while (existing.includes(id) && tries < 50);
  return id;
}


function applySort({ data, sortField, sortOrder }) {
  if (!sortField) return data;
  const dir = sortOrder === "desc" ? -1 : 1;
  return [...data].sort((a, b) => {
    const va = a[sortField];
    const vb = b[sortField];
    if (va == null) return -1 * dir;
    if (vb == null) return 1 * dir;
    return String(va).localeCompare(String(vb), "tr", { sensitivity: "base" }) * dir;
  });
}

function paginate({ data, page, pageSize }) {
  const start = (page || 0) * (pageSize || 10);
  const end = start + (pageSize || 10);
  return data.slice(start, end);
}

async function listServer(params) {
  const { page=0, pageSize=10, sortField, sortOrder, q, dept } = params || {};

  // Backend: GET /api/Employee/GetEmployeeDetails
  const res = await api.get("/Employee/GetEmployeeDetails");
  const payload = res?.data;
  const arr = (payload?.data || payload?.Data || []).map(d => ({
    id: d.id ?? d.Id,
    name: [d.name ?? d.Name, d.surname ?? d.Surname].filter(Boolean).join(" "),
    title: d.title ?? d.StatuName ?? d.EmployeeTypeName ?? "",
    dept: d.departmentName ?? d.DepartmentName ?? "",
    startDate: toYMD(d.startDate ?? d.StartDate ?? null),
    category: d.employeeTypeName ?? d.EmployeeTypeName ?? "",
    gender: d.genderName ?? d.GenderName ?? "",
    city: d.locationName ?? d.LocationName ?? "",
    district: "",
    phone: d.phoneNumber ?? d.PhoneNumber ?? "",
    email: d.email ?? d.Email ?? ""
  }));

  // Client-side filter/sort/paginate for UI expectations
  let data = arr;
  if (dept && dept !== "Tümü") {
    data = data.filter(x => (x.dept || "").toLowerCase() === String(dept).toLowerCase());
  }
  if (q) {
    const qq = String(q).toLowerCase();
    data = data.filter(r =>
      `${r.name} ${r.title} ${r.dept} ${r.city} ${r.district} ${r.phone} ${r.email}`.toLowerCase().includes(qq)
    );
  }
  data = applySort({ data, sortField, sortOrder });
  const items = paginate({ data, page, pageSize });
  return { items, total: data.length };
}


async function createServer(form) {
  const [
    companies, branches, departments, units, locations,
    eduTypes, empTypes, genders, statusList, allEmployees
  ] = await Promise.all([
    api.get("/Company/GetAll"),
    api.get("/Branch/GetAll"),
    api.get("/Department/GetAll"),
    api.get("/Unit/GetAll"),
    api.get("/Location/GetAll"),
    api.get("/EducationType/GetAll"),
    api.get("/EmployeeType/GetAll"),
    api.get("/Gender/GetAll"),
    api.get("/Statu/GetAll"),
    api.get("/Employee/GetEmployeeDetails")
  ]);

  const firstId = (resp) => (resp?.data?.data?.[0]?.id ?? resp?.data?.Data?.[0]?.Id ?? 0);
  const pickId = (val, resp) => (val !== undefined && val !== null && val !== "" ? Number(val) : firstId(resp));

  const existing = (allEmployees?.data?.data || allEmployees?.data?.Data || []);
  const existingIds = new Set(existing.map(x => String(x?.identityNumber ?? x?.IdentityNumber ?? "")).filter(Boolean));

  const fullName = `${String(form?.name||"").trim()} ${String(form?.surname||"").trim()}`.trim();
  const [nm, sr] = fullName.split(/\s+(.+)?/).length > 1
    ? [fullName.split(/\s+(.+)?/)[0], fullName.split(/\s+(.+)?/)[1]||""]
    : [fullName, ""];

  let identityNumber = String(form?.identityNumber || "").trim();
  if (!identityNumber || existingIds.has(identityNumber)) {
    identityNumber = generateIdentityNumber(Array.from(existingIds));
  }

  const payload = {
    companyId:       pickId(form?.companyId,       companies),
    branchId:        pickId(form?.branchId,        branches),
    departmentId:    pickId(form?.departmentId,    departments),
    unitId:          pickId(form?.unitId,          units),
    locationId:      pickId(form?.locationId,      locations),
    educationTypeId: pickId(form?.educationTypeId, eduTypes),
    employeeTypeId:  pickId(form?.employeeTypeId,  empTypes),
    genderId:        pickId(form?.genderId,        genders),
    statuId:         pickId(form?.statuId,         statusList),
    name:            nm,
    surname:         sr,
    identityNumber:  identityNumber,
    email:           String(form?.email || ""),
    phoneNumber: (String(form?.phone||"").replace(/\D/g,"")), title: String(form?.title||"Personel"),
    city:            String(form?.city || ""),
    district:        String(form?.district || ""),
    address:         String(form?.address || ""),
    startDate:       form?.startDate ? new Date(form.startDate) : new Date(),
    birthDate:       form?.birthDate ? new Date(form.birthDate) : new Date("1990-01-01T00:00:00"),
    isRetired:       !!form?.isRetired
  };

  const addRes = await api.post("/Employee/Add", payload);

  // Refresh list to get created ID
  const after = await api.get("/Employee/GetEmployeeDetails");
  const list = (after?.data?.data || after?.data?.Data || []);
  const created = list.find(x => String(x.identityNumber || x.IdentityNumber) === identityNumber)
                || list.find(x => (`${String(x.name||x.Name||"").trim()} ${String(x.surname||x.Surname||"").trim()}`).trim() === (`${nm} ${sr}`).trim());
  const createdId = created?.id ?? created?.Id ?? null;

  // If manager specified, update the record with managerId (backend Add doesn't accept ManagerId)
  if (createdId && form?.managerId) {
    const upd = {
      id: createdId,
      companyId: payload.companyId,
      branchId: payload.branchId,
      departmentId: payload.departmentId,
      unitId: payload.unitId,
      locationId: payload.locationId,
      educationTypeId: payload.educationTypeId,
      employeeTypeId: payload.employeeTypeId,
      genderId: payload.genderId,
      bloodTypeId: 0,
      name: payload.name,
      surname: payload.surname,
      identityNumber: payload.identityNumber,
      email: payload.email,
      phoneNumber: payload.phoneNumber,
      title: payload.title,
      address: payload.address,
      startDate: payload.startDate,
      endDate: null,
      birthDate: payload.birthDate,
      isRetired: !!payload.isRetired,
      managerId: Number(form.managerId)
    };
    try { await api.put("/Employee/Update", upd); } catch (_) {}
  }

  return addRes?.data;
}

async function getByIdServer(id) {
  const toModel = (d) => ({
    id: d.id ?? d.Id,
    // Display fields
    name: [d.name ?? d.Name, d.surname ?? d.Surname].filter(Boolean).join(" "),
    title: d.title ?? d.StatuName ?? d.EmployeeTypeName ?? "",
    dept: d.departmentName ?? d.DepartmentName ?? "",
    manager: d.managerName ?? d.ManagerName ?? "",
    location: d.locationName ?? d.LocationName ?? "",
    role: d.employeeTypeName ?? d.EmployeeTypeName ?? "",
    status: d.statuName ?? d.StatuName ?? "Aktif",
    phone: d.phoneNumber ?? d.PhoneNumber ?? "",
    email: d.email ?? d.Email ?? "",
    hireDate: toYMD(d.startDate ?? d.StartDate ?? null),
    endDate: toYMD(d.endDate ?? d.EndDate ?? null),
    city: d.locationName ?? d.LocationName ?? "",
    nationalId: d.identityNumber ?? d.IdentityNumber ?? "",
    birthDate: toYMD(d.birthDate ?? d.BirthDate ?? null),
    gender: d.genderName ?? d.GenderName ?? "",
    education: d.educationTypeName ?? d.EducationTypeName ?? "",
    company: d.companyName ?? d.CompanyName ?? "",
    branch: d.branchName ?? d.BranchName ?? "",
    unit: d.unitName ?? d.UnitName ?? "",
    address: d.address ?? d.Address ?? "",
    isRetired: !!(d.isRetired ?? d.IsRetired),

    // Numeric IDs for edit form
    companyId: d.companyId ?? d.CompanyId ?? null,
    branchId: d.branchId ?? d.BranchId ?? null,
    departmentId: d.departmentId ?? d.DepartmentId ?? null,
    unitId: d.unitId ?? d.UnitId ?? null,
    locationId: d.locationId ?? d.LocationId ?? null,
    educationTypeId: d.educationTypeId ?? d.EducationTypeId ?? null,
    employeeTypeId: d.employeeTypeId ?? d.EmployeeTypeId ?? null,
    genderId: d.genderId ?? d.GenderId ?? null,
    statuId: d.statuId ?? d.StatuId ?? null,
    managerId: d.managerId ?? d.ManagerId ?? 0,
    bloodTypeId: d.bloodTypeId ?? d.BloodTypeId ?? 0
  });

  const myId = getEmployeeIdFromToken();
  if (myId != null && String(id) === String(myId)) {
    // Use dedicated endpoint for current user's details
    const meRes = await api.get("/Employee/GetEmployeeDetailsById");
    const payload = meRes?.data;
    const d = (payload?.data || payload?.Data || null);
    if (!d) return null;
    return toModel(d);
  }

  // Fallback for viewing other employees: fetch list and pick by id
  const res = await api.get("/Employee/GetEmployeeDetails");
  const payload = res?.data;
  const dlist = (payload?.data || payload?.Data || []);
  const d = dlist.find(x => String(x.id ?? x.Id) === String(id));
  if (!d) return null;
  return toModel(d);

}
function exportToExcel(rows) {
  const clean = rows.map(r => ({
    ID: r.id,
    AdSoyad: r.name,
    Unvan: r.title,
    Departman: r.dept,
    Etiketler: (r.tags || []).join(", "),
    Sehir: r.city,
    Ilce: r.district || "",
    Telefon: r.phone,
    Email: r.email
  }));
  const ws = XLSX.utils.json_to_sheet(clean);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Personeller");
  XLSX.writeFile(wb, "personeller.xlsx");
}

export const employeesService = {
  async list(params) { return listServer(params); },
  async getById(id) { return getByIdServer(id); },
  async create(form) { return createServer(form); },
  async update(form) { return updateServer(form); },
  async remove(id) { return deleteServer(id); },
  exportToExcel
};

async function updateServer(form) {
  // Fetch lookups to ensure we pass numeric IDs that backend expects
  const [
    companies, branches, departments, units, locations,
    eduTypes, empTypes, genders, statusList
  ] = await Promise.all([
    api.get("/Company/GetAll"),
    api.get("/Branch/GetAll"),
    api.get("/Department/GetAll"),
    api.get("/Unit/GetAll"),
    api.get("/Location/GetAll"),
    api.get("/EducationType/GetAll"),
    api.get("/EmployeeType/GetAll"),
    api.get("/Gender/GetAll"),
    api.get("/Statu/GetAll")
  ]);

  const norm = (resp) => (resp?.data?.data || resp?.data?.Data || resp?.data || [])
    .map(x => ({ id: x.id ?? x.Id, name: x.name ?? x.Name }));

  const pickId = (val, list) => {
    if (val === 0) return 0;
    if (val !== undefined && val !== null && val !== "" && !Number.isNaN(Number(val))) return Number(val);
    if (typeof val === "string") {
      const m = list.find(o => String(o.name || "").toLowerCase() === val.toLowerCase());
      if (m) return Number(m.id);
    }
    return (list[0]?.id) ? Number(list[0].id) : 0;
  };

  const companiesL  = norm(companies);
  const branchesL   = norm(branches);
  const departmentsL= norm(departments);
  const unitsL      = norm(units);
  const locationsL  = norm(locations);
  const eduTypesL   = norm(eduTypes);
  const empTypesL   = norm(empTypes);
  const gendersL    = norm(genders);
  const statusL     = norm(statusList);

  const [name, surname] = String(form?.name || "").trim().split(/\s+/).length > 1
    ? [String(form.name).trim().split(/\s+/).slice(0, -1).join(" "), String(form.name).trim().split(/\s+/).slice(-1)[0]]
    : [String(form?.name || "").trim(), String(form?.surname || "").trim()];

  const payload = {
    id: Number(form.id),
    companyId:      pickId(form.companyId, companiesL),
    branchId:       pickId(form.branchId, branchesL),
    departmentId:   pickId(form.departmentId, departmentsL),
    unitId:         pickId(form.unitId, unitsL),
    locationId:     pickId(form.locationId, locationsL),
    educationTypeId:pickId(form.educationTypeId, eduTypesL),
    statuId:        pickId(form.statuId, statusL),
    name,
    surname,
    identityNumber: String(form.identityNumber||"").trim(),
    email:          String(form.email || ""),
    phoneNumber: (String(form.phone||"").replace(/\D/g,"")), title: String(form.title||"Personel"),
    startDate:      form.startDate ? new Date(form.startDate) : new Date(),
    endDate:        form.endDate ? new Date(form.endDate) : null,
    birthDate:      form.birthDate ? new Date(form.birthDate) : new Date("1990-01-01T00:00:00"),
    employeeTypeId: pickId(form.employeeTypeId, empTypesL),
    genderId:       pickId(form.genderId, gendersL),
    isRetired:      !!form.isRetired,
    address:        String(form.address || ""),
    city:           String(form.city || ""),
    district:       String(form.district || ""),
    // ManagerId can be null/0 to clear manager
    managerId: (form.managerId === "" || form.managerId === null || form.managerId === undefined) ? null : Number(form.managerId)
  };
console.log(payload);
  const res = await api.put("/Employee/Update", payload);
  return res?.data;
}

async function deleteServer(id) {
  if (id == null) return null;
  // Backend expects simple int parameter via querystring
  const res = await api.post(`/Employee/Delete`, null, { params: { employeeId: Number(id) } });
  return res?.data;
}


