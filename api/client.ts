
import axios from 'axios';
import { API_CONFIG } from './config';

const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// إضافة اعتراض للطلبات لحقن التوكن
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// اعتراض الردود لمعالجة الأخطاء بشكل موحد
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'حدث خطأ غير متوقع';

    if (!error.response) {
      message = 'تعذر الاتصال بالخادم، قد يكون الرابط متوقفاً حالياً. تم الانتقال للعمل بالوضع المحلي.';
    } else {
      if (error.response.status === 401) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        window.dispatchEvent(new Event('auth:unauthorized'));
      }
      message = error.response.data?.message || `خطأ في السيرفر (${error.response.status})`;
    }

    console.warn('API Client Warning:', message);
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
