import React, { useState } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { login } from '../api';
import { useAuth } from '../context/useAuth';

const Login = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { onLogin } = useAuth();

    const onFinish = async (values) => {
        setLoading(true);
        try {
            // 调用后端登录接口
            const res = await login(values);
            
            console.log('登陆响应（完整）:', res);
            console.log('登陆响应数据:', res?.data);
            
            // 如果后端返回 token（JWT），则保存到 localStorage 并使用 token 验证。
            // 否则保留 session 逻辑（兼容后端仍使用 session 的情况）。
            const tokenFromRes = res?.data?.token;
            if (tokenFromRes) {
                // 存储 token，用于后续请求的 Authorization 头
                localStorage.setItem('auth_token', tokenFromRes);
                message.success('登录成功');
                onLogin();
                setTimeout(() => {
                    navigate('/stalls', { replace: true });
                }, 100);
            } else if (res?.data?.message === '登录成功') {
                // 步骤 1: 显示成功消息
                message.success(res.data.message || '登录成功');
                
                // 步骤 2: 设置一个本地标记表示已登陆（用于前端状态管理）
                // 由于后端使用 session，cookie 会自动保存在浏览器
                // 前端只需设置一个本地标记，让 Context 知道已登陆
                localStorage.setItem('token', 'session-authenticated'); // 标记已通过 session 认证
                
                // 步骤 3: 调用 onLogin() 更新全局认证状态
                onLogin();
                
                // 步骤 4: 延迟后跳转到主页面
                setTimeout(() => {
                    navigate('/stalls', { replace: true });
                }, 100);
            } else {
                console.error('登陆失败。响应数据:', res?.data);
                message.error(res?.data?.message || '登录失败，请检查用户名或密码');
            }
        } catch (err) {
            // 显示后端返回的错误信息（如果有）以便排查
            console.error('登陆错误：', err);
            console.error('错误响应:', err?.response?.data);
            const errMsg = err?.response?.data?.message || '登录失败，请检查用户名或密码';
            message.error(errMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f2f5' }}>
            <Card title="夜市信息管理系统 - 管理员登录" style={{ width: 400 }}>
                <Form
                    name="login_form"
                    onFinish={onFinish}
                >
                    <Form.Item
                        name="username"
                        rules={[{ required: true, message: '请输入用户名!' }]}
                    >
                        <Input prefix={<UserOutlined />} placeholder="用户名" />
                    </Form.Item>
                    <Form.Item
                        name="password"
                        rules={[{ required: true, message: '请输入密码!' }]}
                    >
                        <Input.Password prefix={<LockOutlined />} placeholder="密码" />
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={loading} block>
                            登录
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default Login;