import React, { useState, useEffect } from 'react';
import { Table, Button, Space, message, Tag, Popconfirm, Modal, Form, Input, Select } from 'antd';
import { fetchComplaints, addComplaint, resolveComplaint, deleteComplaint, fetchStalls } from '../api';

const { Option } = Select;
const { TextArea } = Input;

const ComplaintList = () => {
    const [complaints, setComplaints] = useState([]);
    const [stalls, setStalls] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();

    const loadData = async () => {
        setLoading(true);
        try {
            const [compRes, stallRes] = await Promise.all([fetchComplaints(), fetchStalls()]);
            setComplaints(compRes.data);
            setStalls(stallRes.data);
        } catch {
            message.error('加载数据失败');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleAdd = async () => {
        try {
            const values = await form.validateFields();
            await addComplaint(values);
            message.success('投诉提交成功');
            setIsModalVisible(false);
            form.resetFields();
            loadData();
        } catch {
            message.error('提交失败');
        }
    };

    const handleResolve = async (id) => {
        try {
            await resolveComplaint(id);
            message.success('已标记为处理完成');
            loadData();
        } catch {
            message.error('操作失败');
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteComplaint(id);
            message.success('删除成功');
            loadData();
        } catch {
            message.error('删除失败');
        }
    };

    const columns = [
        { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
        { title: '投诉内容', dataIndex: 'content', key: 'content', ellipsis: true },
        { title: '涉及摊位', dataIndex: 'stall_number', key: 'stall_number', render: text => text || '未知' },
        { title: '提交时间', dataIndex: 'create_time', key: 'create_time' },
        { 
            title: '状态', 
            dataIndex: 'status', 
            key: 'status',
            render: status => (
                <Tag color={status === 'resolved' ? 'green' : 'orange'}>
                    {status === 'resolved' ? '已处理' : '待处理'}
                </Tag>
            )
        },
        {
            title: '操作',
            key: 'action',
            render: (_, record) => (
                <Space>
                    {record.status === 'pending' && (
                        <Button type="primary" size="small" onClick={() => handleResolve(record.id)}>解决</Button>
                    )}
                    <Popconfirm title="删除此记录？" onConfirm={() => handleDelete(record.id)}>
                        <Button type="text" danger size="small">删除</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                <h2>顾客投诉管理</h2>
                <Button type="primary" danger onClick={() => setIsModalVisible(true)}>新增投诉 (模拟)</Button>
            </div>
            <Table columns={columns} dataSource={complaints} rowKey="id" loading={loading} bordered />

            <Modal title="新增投诉" open={isModalVisible} onOk={handleAdd} onCancel={() => setIsModalVisible(false)}>
                <Form form={form} layout="vertical">
                    <Form.Item name="stall_id" label="被投诉摊位">
                        <Select placeholder="选择摊位 (可选)" allowClear>
                            {stalls.map(s => (
                                <Option key={s.id} value={s.id}>{s.stall_number}</Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item name="content" label="投诉内容" rules={[{ required: true }]}>
                        <TextArea rows={4} />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default ComplaintList;