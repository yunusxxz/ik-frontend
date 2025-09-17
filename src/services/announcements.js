import api from "./api";

function toISODate(d){
  if(!d) return d;
  const dateOnly = typeof d === "string" ? d.slice(0,10) : new Date(d).toISOString().slice(0,10);
  return dateOnly; // Backend Add/Update endpointlerinin tarih formatı yalnızca YYYY-MM-DD olarak gönderilir
}

export async function listAnnouncements(){
  const res = await api.get("/Announcement/GetAnnouncements");
  return res?.data?.data ?? res?.data?.Data ?? [];
}

export async function addAnnouncement({ title, content, startDate, endDate, companyIds=[], departmentIds=[], locationIds=[] }){
  const payload = {
    title: String(title||""),
    content: String(content||""),
    startDate: toISODate(startDate),
    endDate: toISODate(endDate),
    companyIds: (companyIds||[]).map(Number),
    departmentIds: (departmentIds||[]).map(Number),
    locationIds: (locationIds||[]).map(Number)
  };
  const res = await api.post("/Announcement/Add", payload);
  return res?.data;
}

export async function updateAnnouncement({ id, title, content, startDate, endDate, companyIds=[], departmentIds=[], locationIds=[] }){
  const payload = {
    id: Number(id),
    title: String(title||""),
    content: String(content||""),
    startDate: toISODate(startDate),
    endDate: toISODate(endDate),
    companyIds: (companyIds||[]).map(Number),
    departmentIds: (departmentIds||[]).map(Number),
    locationIds: (locationIds||[]).map(Number)
  };
  const res = await api.put("/Announcement/Update", payload);
  return res?.data;
}

export async function deleteAnnouncement(id){
  const res = await api.post("/Announcement/Delete", null, { params: { id: Number(id) } });
  return res?.data;
}

// src/services/announcements.js
const KEY = "nilhr_announcements_v1";

function load() {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : []; }
  catch (e) { console.error("announcements.load", e); return []; }
}
function save(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); }
  catch (e) { console.error("announcements.save", e); }
}

export function getAll() {
  return load().sort((a,b) => (b.pinned===true)-(a.pinned===true) || new Date(b.createdAt)-new Date(a.createdAt));
}
export function create(data) {
  const now = new Date().toISOString();
  const item = {
    id: Date.now(),
    title: data.title?.trim() || "Başlıksız",
    content: data.content?.trim() || "",
    dept: data.dept?.trim() || "Genel",
    author: data.author?.trim() || "İK",
    startAt: data.startAt || now,
    endAt: data.endAt || null,
    pinned: !!data.pinned,
    readBy: [],
    createdAt: now,
    updatedAt: now,
    link: data.link || "",
    tags: data.tags || [],
  };
  const list = load();
  list.unshift(item);
  save(list);
  return item;
}
export function update(id, patch) {
  const list = load();
  const idx = list.findIndex(x=>x.id===id);
  if (idx===-1) return null;
  list[idx] = { ...list[idx], ...patch, updatedAt: new Date().toISOString() };
  save(list); return list[idx];
}
export function remove(id) { save(load().filter(x=>x.id!==id)); }
export function togglePin(id) {
  const list = load(); const idx = list.findIndex(x=>x.id===id); if(idx===-1) return null;
  list[idx].pinned = !list[idx].pinned; list[idx].updatedAt = new Date().toISOString(); save(list); return list[idx];
}
export function toggleRead(id, user="me") {
  const list = load(); const idx = list.findIndex(x=>x.id===id); if(idx===-1) return null;
  const r = new Set(list[idx].readBy||[]); r.has(user)?r.delete(user):r.add(user);
  list[idx].readBy = Array.from(r); list[idx].updatedAt = new Date().toISOString(); save(list); return list[idx];
}