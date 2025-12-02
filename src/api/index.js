import axios from 'axios';

// 基础配置
const API_BASE_URL = 'http://127.0.0.1:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    // ✅ 关键：让所有请求自动携带 cookie（session）
    withCredentials: true,
});

// 请求拦截器：处理 Session 认证
// 由于使用 Session 认证（不是 JWT Token），withCredentials 会自动携带 cookie
// 无需在此添加 Authorization 头
api.interceptors.request.use((config) => {
    try {
        // 支持两种本地存储 key：'auth_token'（JWT）和 'token'（兼容旧标记）
        const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
        // 如果 token 存在且不是 session-authenticated 的占位标记，则注入 Authorization 头
        if (token && token !== 'session-authenticated') {
            config.headers = config.headers || {};
            if (!config.headers.Authorization) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
    } catch {
        // 忽略 localStorage 访问错误
    }
    return config;
}, (error) => Promise.reject(error));

// 响应拦截器：处理 401 错误（可选）
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Session 过期：清除本地认证标记，但不要在拦截器内跳转或刷新页面
            // 让上层（如 AuthContext）决定如何处理重定向，避免刷新循环
            localStorage.removeItem('token');
        }
        return Promise.reject(error);
    }
);

// --- 1. 管理员 (登录) ---
export const login = (data) => api.post('/login', data);

// --- 2. 摊主管理 (Vendors) ---
export const fetchVendors = () => api.get('/vendors');
export const fetchVendorById = (id) => api.get(`/vendors/${id}`);
export const addVendor = (data) => api.post('/vendors', data);
export const updateVendor = (id, data) => api.put(`/vendors/${id}`, data);
export const deleteVendor = (id) => api.delete(`/vendors/${id}`);

// --- 3. 摊位管理 (Stalls) ---
export const fetchStalls = () => api.get('/stalls');
export const fetchStallById = (id) => api.get(`/stalls/${id}`);
export const addStall = (data) => api.post('/stalls', data);
export const updateStall = (id, data) => api.put(`/stalls/${id}`, data); // 更新静态信息
export const deleteStall = (id) => api.delete(`/stalls/${id}`);
// 业务操作
export const rentStall = (id, vendorId) => api.put(`/stalls/${id}/rent`, { vendor_id: vendorId });
export const clearStall = (id) => api.put(`/stalls/${id}/clear`);

// --- 4. 商品管理 (Products) ---
export const fetchProducts = () => api.get('/products');
export const addProduct = (data) => api.post('/products', data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);

// --- 5. 投诉管理 (Complaints) ---
export const fetchComplaints = () => api.get('/complaints');
export const addComplaint = (data) => api.post('/complaints', data);
export const resolveComplaint = (id) => api.put(`/complaints/${id}/resolve`);
export const deleteComplaint = (id) => api.delete(`/complaints/${id}`);

// --- 6. 交易记录 (Transactions) ---
export const fetchTransactions = () => api.get('/transactions');
export const addTransaction = (data) => api.post('/transactions', data);

export default api;