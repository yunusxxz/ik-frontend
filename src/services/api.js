import axios from "axios";
import { CONFIG } from "../config";
import { showAlert } from "../store/slices/uiSlice";

const api = axios.create({
  withCredentials: true,
  baseURL: (typeof CONFIG !== "undefined" ? CONFIG.API_BASE_URL : "/api")});

// Store referansı için
let storeRef = null;

// Store referansını set etmek için fonksiyon
export const setStoreRef = (store) => {
  storeRef = store;
};

api.interceptors.request.use((config) => {
  // Disable cache for GETs to ensure fresh DB data
  if ((config.method||'').toLowerCase()==='get') {
    config.headers['Cache-Control'] = 'no-cache';
    config.headers['Pragma'] = 'no-cache';
  }
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor - hata yönetimi
api.interceptors.response.use(
  (response) => {
    try {
      const method = (response.config?.method || '').toLowerCase();
      if (["post", "put", "patch", "delete"].includes(method)) {
        const data = response.data;
        let message = (typeof data === 'object' && (data?.message || data?.Message)) || "İşlem başarıyla tamamlandı";
        if (storeRef) {
          storeRef.dispatch(showAlert({ severity: 'success', message }));
        }
      }
    } catch (_) {}
    return response;
  },
  (error) => {
    // Backend mesajını yakalayıp kullanıcıya göster
    try {
      const status = error.response?.status;
      const data = error.response?.data;
      let message = typeof data === 'string' ? data : (data?.message || data?.Message || error.message || 'İşlem sırasında bir hata oluştu');
      const severity = status >= 500 ? 'error' : (status >= 400 ? 'warning' : 'info');
      if (storeRef) {
        storeRef.dispatch(showAlert({ severity, message }));
      }
      if (status === 401) {
        console.log("401 Unauthorized - Token geçersiz olabilir");
      }
    } catch (e) {
      console.error('Alert dispatch error:', e);
    }
    return Promise.reject(error);
  }
);

export default api;
