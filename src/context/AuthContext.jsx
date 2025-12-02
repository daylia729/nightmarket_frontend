import React, { useState, useEffect } from 'react';
import api, { fetchVendors } from '../api';
import { AuthContext } from './authContextStore';

// AuthProvider 组件：包装整个应用，管理全局认证状态
export const AuthProvider = ({ children }) => {
    // 初始化状态：从 localStorage 读取本地标记（session 已认证）
    const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // 初始化时检查会话

    // 登陆函数
    const onLogin = (userData = null) => {
        setIsAuthenticated(true);
        if (userData) {
            setUser(userData);
        }
    };

    // 登出函数
    const onLogout = async () => {
        try {
            // 可选：调用后端登出接口清除 session
            await api.post('/logout');
        } catch (err) {
            console.error('登出时出错:', err);
        } finally {
            setIsAuthenticated(false);
            setUser(null);
            localStorage.removeItem('token');
        }
    };

    // 在组件挂载时，验证会话是否仍然有效
    useEffect(() => {
        let mounted = true;
        const verifySession = async () => {
            try {
                // 使用命名导出的轻量检查接口（fetchVendors），明确用途
                const res = await fetchVendors();
                if (!mounted) return;
                if (res?.status === 200) {
                    setIsAuthenticated(true);
                } else {
                    setIsAuthenticated(false);
                    localStorage.removeItem('token');
                }
            } catch (err) {
                if (!mounted) return;
                // 如果错误是 401，表示会话无效；否则也将视为未认证
                if (err?.response?.status === 401) {
                    setIsAuthenticated(false);
                } else {
                    setIsAuthenticated(false);
                }
                localStorage.removeItem('token');
            } finally {
                if (mounted) setLoading(false);
            }
        };

        verifySession();

        return () => { mounted = false; };
    }, []);

    const value = { isAuthenticated, user, loading, onLogin, onLogout };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// 注意：useAuth 已移到独立文件 `src/context/useAuth.js`，避免与组件导出混淆
