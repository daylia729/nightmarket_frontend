import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from 'antd';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import Sidebar from './components/sidebar';
import StallList from './pages/StallList';
import VendorList from './pages/VendorList';
import ProductList from './pages/ProductList';
import TransactionList from './pages/TransactionList';
import ComplaintList from './pages/ComplaintList';
import Login from './pages/Login';


const { Header, Content, Footer } = Layout;

// 简单的 Auth Mock (实际应用中会使用 Context/Redux)
// 鉴权改为基于 localStorage 中是否存在 `token`。

// 布局组件
const AppLayout = ({ children }) => (
    <Layout style={{ minHeight: '100vh' }}>
        <Sidebar />
        <Layout>
            <Header style={{ padding: 0, background: '#fff' }} />
            <Content style={{ margin: '24px 16px 0' }}>
                <div style={{ padding: 24, minHeight: 800, background: '#fff' }}>
                    {children}
                </div>
            </Content>
            <Footer style={{ textAlign: 'center' }}>
                夜市信息管理系统 ©2025 Created by Gemini
            </Footer>
        </Layout>
    </Layout>
);

// 内部应用组件：在这里使用 useAuth hook
const AppContent = () => {
    const { isAuthenticated, loading } = useAuth();

    // 初始化时显示加载状态
    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <p>正在加载...</p>
            </div>
        );
    }

    return (
        <Routes>
            {/* 登录路由（不需要鉴权） */}
            <Route path="/login" element={<Login />} />

            {/* 保护路由：其他所有路由需要鉴权 */}
            {isAuthenticated ? (
                <Route path="/*" element={<AppLayout> <RoutingContent /> </AppLayout>} />
            ) : (
                <Route path="/*" element={<Navigate to="/login" replace />} />
            )}
        </Routes>
    );
};

const App = () => {
    return (
        <AuthProvider>
            <Router>
                <AppContent />
            </Router>
        </AuthProvider>
    );
};

// 路由内容组件
const RoutingContent = () => (
    <Routes>
        {/* 核心管理页面 */}
        <Route path="/stalls" element={<StallList />} />
        <Route path="/vendors" element={<VendorList />} />
        <Route path="/products" element={<ProductList />} />
        <Route path="/transactions" element={<TransactionList />} />
        <Route path="/complaints" element={<ComplaintList />} />
        {/* 默认路由 */}
        <Route path="*" element={<Navigate to="/stalls" />} />
    </Routes>
);

export default App;

