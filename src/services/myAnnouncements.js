import api from "./api";

export async function listMyAnnouncements(){
  const res = await api.get("/Announcement/GetMyAnnouncements");
  return res?.data?.data ?? res?.data?.Data ?? [];
}


