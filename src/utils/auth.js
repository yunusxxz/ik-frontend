
export function decodeJwt(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(atob(base64).split("").map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join(""));
    return JSON.parse(json);
  } catch {
    return null;
  }
}
export function getEmployeeIdFromToken(tokenIn) {
  const token = tokenIn || (typeof localStorage !== "undefined" ? localStorage.getItem("token") : null);
  const p = decodeJwt(token) || {};
  const candidates = [
    "employeeId","EmployeeId","EmployeeID","empId","EmpId",
    "id","Id","userId","UserId","nameid","nameidentifier",
    "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
  ];
  for (const k of candidates) {
    const v = p?.[k];
    if (v == null) continue;
    const num = parseInt(String(v).match(/\d+/)?.[0] || "", 10);
    if (!isNaN(num) && num > 0) return num;
  }
  return null;
}

export function getRolesFromToken(tokenIn) {
  const token = tokenIn || (typeof localStorage !== "undefined" ? localStorage.getItem("token") : null);
  const p = decodeJwt(token) || {};
  const claimKey = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";
  const rolesRaw = p?.[claimKey] ?? p?.role ?? p?.roles ?? [];
  if (Array.isArray(rolesRaw)) return rolesRaw.map(String);
  if (typeof rolesRaw === "string") {
    try { return JSON.parse(rolesRaw); } catch { return rolesRaw.split(/[,\s]+/).filter(Boolean); }
  }
  return [];
}
