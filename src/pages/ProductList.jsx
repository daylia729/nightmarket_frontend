import React, { useState, useEffect } from 'react';
import { Table, Button, Space, message, Popconfirm, Modal, Form, Input, InputNumber, Select } from 'antd';
import { fetchProducts, addProduct, updateProduct, deleteProduct, fetchStalls } from '../api';

const { Option } = Select;

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [stalls, setStalls] = useState([]); // 用于选择摊位
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form] = Form.useForm();

    const loadData = async () => {
        setLoading(true);
        try {
            const [prodRes, stallRes] = await Promise.all([fetchProducts(), fetchStalls()]);
            setProducts(prodRes.data);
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

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            if (editingId) {
                await updateProduct(editingId, values);
                message.success('更新成功');
            } else {
                await addProduct(values);
                message.success('添加成功');
            }
            setIsModalVisible(false);
            loadData();
        } catch {
            message.error('操作失败');
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteProduct(id);
            message.success('删除成功');
            loadData();
        } catch {
            message.error('删除失败');
        }
    };

    const columns = [
        { title: '商品名', dataIndex: 'name', key: 'name' },
        { title: '价格', dataIndex: 'price', key: 'price', render: val => `¥${val}` },
        { title: '分类', dataIndex: 'category', key: 'category' },
        { title: '所属摊位', dataIndex: 'stall_number', key: 'stall_number', render: (text) => <Space>{text || '未关联'}</Space> },
        {
            title: '操作',
            key: 'action',
            render: (_, record) => (
                <Space>
                    <Button type="link" onClick={() => handleOpenModal(record)}>编辑</Button>
                    <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}>
                        <Button type="link" danger>删除</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                <h2>商品管理</h2>
                <Button type="primary" onClick={() => handleOpenModal(null)}>添加商品</Button>
            </div>
            <Table columns={columns} dataSource={products} rowKey="id" loading={loading} bordered />

            <Modal title={editingId ? "编辑商品" : "添加商品"} open={isModalVisible} onOk={handleOk} onCancel={() => setIsModalVisible(false)}>
                <Form form={form} layout="vertical">
                    <Form.Item name="name" label="商品名称" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="price" label="价格" rules={[{ required: true }]}>
                        <InputNumber style={{ width: '100%' }} min={0} />
                    </Form.Item>
                    <Form.Item name="category" label="分类">
                        <Input placeholder="例如 小吃" />
                    </Form.Item>
                    {/* 添加时必须选择摊位，编辑时也可以改，但后端逻辑要支持 */}
                    <Form.Item name="stall_id" label="所属摊位" rules={[{ required: true }]}>
                        <Select placeholder="选择摊位" disabled={!!editingId}>
                            {stalls.map(s => (
                                <Option key={s.id} value={s.id}>{s.stall_number} ({s.status === 'occupied' ? s.vendor_name : '空闲'})</Option>
                            ))}
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default ProductList;