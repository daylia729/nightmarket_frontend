import React from 'react';
import { Menu, Layout } from 'antd';
import { UserOutlined, ShopOutlined, TransactionOutlined, CommentOutlined, AppstoreOutlined } from '@ant-design/icons';
import { Link, useLocation } from 'react-router-dom';

const { Sider } = Layout;

const Sidebar = () => {
    const location = useLocation();
    
    // 根据当前路由选中菜单项
    const selectedKey = location.pathname.split('/')[1] || 'stalls';

    return (
        <Sider theme="dark" width={200}>
            <div className="logo" style={{ height: 32, margin: 16, color: 'white', fontSize: '18px', textAlign: 'center' }}>
                夜市管理系统
            </div>
            <Menu 
                theme="dark" 
                mode="inline" 
                selectedKeys={[selectedKey]}
                items={[
                    {
                        key: 'stalls',
                        icon: <ShopOutlined />,
                        label: <Link to="/stalls">摊位管理</Link>
                    },
                    {
                        key: 'vendors',
                        icon: <UserOutlined />,
                        label: <Link to="/vendors">摊主管理</Link>
                    },
                    {
                        key: 'transactions',
                        icon: <TransactionOutlined />,
                        label: <Link to="/transactions">交易记录</Link>
                    },
                    {
                        key: 'products',
                        icon: <AppstoreOutlined />,
                        label: <Link to="/products">商品表</Link>
                    },
                    {
                        key: 'complaints',
                        icon: <CommentOutlined />,
                        label: <Link to="/complaints">投诉处理</Link>
                    }
                ]}
            />
        </Sider>
    );
};

export default Sidebar;