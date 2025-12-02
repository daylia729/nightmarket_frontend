import React, { useState, useEffect } from 'react';
import { Table, Button, Space, message, Tag, Modal, Form, Input, InputNumber, Select, Popconfirm } from 'antd';
import { fetchStalls, addStall, updateStall, deleteStall, rentStall, clearStall, fetchVendors } from '../api';

const { Option } = Select;

const StallList = () => {
    const [stalls, setStalls] = useState([]);
    const [vendors, setVendors] = useState([]); // 用于出租时的下拉列表
    const [loading, setLoading] = useState(false);

    // 模态框状态管理
    const [isEditModalVisible, setIsEditModalVisible] = useState(false); // 新增/编辑基本信息
    const [isRentModalVisible, setIsRentModalVisible] = useState(false); // 出租模态框
    const [currentStall, setCurrentStall] = useState(null); // 当前操作的摊位
    const [form] = Form.useForm();
    const [rentForm] = Form.useForm();

    const loadData = async () => {
        setLoading(true);
        try {
            const [stallRes, vendorRes] = await Promise.all([fetchStalls(), fetchVendors()]);
            setStalls(stallRes.data);
            setVendors(vendorRes.data);
        } catch {
            message.error('加载数据失败');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // --- CRUD 操作 ---
    const handleOpenEdit = (record = null) => {
        setCurrentStall(record);
        setIsEditModalVisible(true);
        if (record) {
            form.setFieldsValue(record);
        } else {
            form.resetFields();
        }
    };

    const handleEditOk = async () => {
        try {
            const values = await form.validateFields();
            if (currentStall) {
                await updateStall(currentStall.id, values);
                message.success('更新成功');
            } else {
                await addStall(values);
                message.success('创建成功');
            }
            setIsEditModalVisible(false);
            loadData();
        } catch (error) {
            message.error(error.response?.data?.error || '操作失败');
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteStall(id);
            message.success('删除成功');
            loadData();
        } catch (error) {
            message.error(error.response?.data?.error || '删除失败');
        }
    };

    // --- 业务操作：出租 & 清退 ---
    const handleOpenRent = (record) => {
        setCurrentStall(record);
        setIsRentModalVisible(true);
        rentForm.resetFields();
    };

    const handleRentOk = async () => {
        try {
            const values = await rentForm.validateFields();
            await rentStall(currentStall.id, values.vendor_id);
            message.success('出租成功');
            setIsRentModalVisible(false);
            loadData();
        } catch {
            message.error('出租失败');
        }
    };

    const handleClear = async (id) => {
        try {
            await clearStall(id);
            message.success('清退成功');
            loadData();
        } catch {
            message.error('清退失败');
        }
    };

    const columns = [
        { title: '编号', dataIndex: 'stall_number', key: 'stall_number' },
        { title: '区域', dataIndex: 'zone', key: 'zone' },
        { title: '面积 (m²)', dataIndex: 'area', key: 'area' },
        { title: '租金', dataIndex: 'rent_price', key: 'rent_price', render: (val) => `¥${val}` },
        { 
            title: '状态', 
            dataIndex: 'status', 
            key: 'status',
            render: (status) => (
                <Tag color={status === 'available' ? 'green' : 'red'}>
                    {status === 'available' ? '空闲' : '已占用'}
                </Tag>
            )
        },
        { title: '当前摊主', dataIndex: 'vendor_name', key: 'vendor_name', render: text => text || '-' },
        {
            title: '操作',
            key: 'action',
            render: (_, record) => (
                <Space>
                    {record.status === 'available' ? (
                        <Button size="small" type="primary" onClick={() => handleOpenRent(record)}>出租</Button>
                    ) : (
                        <Popconfirm title="确定清退该摊位吗？" onConfirm={() => handleClear(record.id)}>
                            <Button size="small" danger>清退</Button>
                        </Popconfirm>
                    )}
                    <Button size="small" onClick={() => handleOpenEdit(record)}>编辑</Button>
                    <Popconfirm title="删除摊位？" onConfirm={() => handleDelete(record.id)}>
                        <Button size="small" type="text" danger>删除</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                <h2>摊位信息管理</h2>
                <Button type="primary" onClick={() => handleOpenEdit(null)}>新增摊位</Button>
            </div>
            <Table columns={columns} dataSource={stalls} rowKey="id" loading={loading} bordered />

            {/* 新增/编辑 Modal */}
            <Modal title={currentStall ? "编辑摊位" : "新增摊位"} open={isEditModalVisible} onOk={handleEditOk} onCancel={() => setIsEditModalVisible(false)}>
                <Form form={form} layout="vertical">
                    <Form.Item name="stall_number" label="编号" rules={[{ required: true }]}>
                        <Input disabled={!!currentStall} placeholder="例如 A-01" />
                    </Form.Item>
                    <Form.Item name="area" label="面积" rules={[{ required: true }]}>
                        <InputNumber style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item name="zone" label="区域">
                        <Input placeholder="例如 烧烤区" />
                    </Form.Item>
                    <Form.Item name="rent_price" label="租金" rules={[{ required: true }]}>
                        <InputNumber style={{ width: '100%' }} />
                    </Form.Item>
                </Form>
            </Modal>

            {/* 出租 Modal */}
            <Modal title="出租摊位" open={isRentModalVisible} onOk={handleRentOk} onCancel={() => setIsRentModalVisible(false)}>
                <Form form={rentForm} layout="vertical">
                    <Form.Item name="vendor_id" label="选择摊主" rules={[{ required: true }]}>
                        <Select showSearch filterOption={(input, option) => option.children.toLowerCase().includes(input.toLowerCase())}>
                            {vendors.map(v => (
                                <Option key={v.id} value={v.id}>{v.name} ({v.phone})</Option>
                            ))}
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default StallList;