import React, { useState, useEffect } from 'react';
import { Table, Button, Space, message, Popconfirm, Modal, Form, Input } from 'antd';
import { fetchVendors, addVendor, updateVendor, deleteVendor } from '../api';

const VendorList = () => {
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingId, setEditingId] = useState(null); // 记录当前是否在编辑模式
    const [form] = Form.useForm();

    // 加载数据
    const loadVendors = async () => {
        setLoading(true);
        try {
            const res = await fetchVendors();
            setVendors(res.data);
        } catch {
            message.error('加载摊主数据失败');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadVendors();
    }, []);

    // 打开模态框（新增或编辑）
    const handleOpenModal = (record = null) => {
        setIsModalVisible(true);
        if (record) {
            setEditingId(record.id);
            form.setFieldsValue(record);
        } else {
            setEditingId(null);
            form.resetFields();
        }
    };

    // 提交表单
    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            if (editingId) {
                await updateVendor(editingId, values);
                message.success('更新成功');
            } else {
                await addVendor(values);
                message.success('添加成功');
            }
            setIsModalVisible(false);
            loadVendors();
        } catch (error) {
            console.error(error);
            // 这里的 error 可能来自 form 校验或 axios 响应
            if (error.response) {
                 message.error(error.response.data.error || '操作失败');
            }
        }
    };

    // 删除摊主
    const handleDelete = async (id) => {
        try {
            await deleteVendor(id);
            message.success('删除成功');
            loadVendors();
        } catch (error) {
            message.error(error.response?.data?.error || '删除失败');
        }
    };

    const columns = [
        { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
        { title: '姓名', dataIndex: 'name', key: 'name' },
        { title: '联系电话', dataIndex: 'phone', key: 'phone' },
        { title: '身份证号', dataIndex: 'id_card', key: 'id_card' },
        { title: '入驻时间', dataIndex: 'join_date', key: 'join_date' },
        {
            title: '租用摊位',
            dataIndex: 'rented_stalls',
            key: 'rented_stalls',
            render: (stalls) => (stalls && stalls.length > 0 ? stalls.join(', ') : '无')
        },
        {
            title: '操作',
            key: 'action',
            render: (_, record) => (
                <Space>
                    <Button type="link" onClick={() => handleOpenModal(record)}>编辑</Button>
                    <Popconfirm title="确定删除吗？" onConfirm={() => handleDelete(record.id)}>
                        <Button type="link" danger>删除</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                <h2>摊主信息管理</h2>
                <Button type="primary" onClick={() => handleOpenModal(null)}>新增摊主</Button>
            </div>
            
            <Table 
                columns={columns} 
                dataSource={vendors} 
                rowKey="id" 
                loading={loading} 
                bordered
            />

            <Modal
                title={editingId ? "编辑摊主" : "新增摊主"}
                open={isModalVisible}
                onOk={handleOk}
                onCancel={() => setIsModalVisible(false)}
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="name" label="姓名" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="phone" label="联系电话" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="id_card" label="身份证号" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default VendorList;