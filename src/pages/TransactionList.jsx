import React, { useState, useEffect } from 'react';
import { Table, Button, message, Modal, Form, InputNumber, Select } from 'antd';
import { fetchTransactions, addTransaction, fetchStalls } from '../api';

const { Option } = Select;

const TransactionList = () => {
    const [transactions, setTransactions] = useState([]);
    const [stalls, setStalls] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();

    const loadData = async () => {
        setLoading(true);
        try {
            const [transRes, stallRes] = await Promise.all([fetchTransactions(), fetchStalls()]);
            setTransactions(transRes.data);
            // 只列出已出租的摊位用于产生交易
            setStalls(stallRes.data.filter(s => s.status === 'occupied'));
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
            await addTransaction(values);
            message.success('交易记录已添加');
            setIsModalVisible(false);
            form.resetFields();
            loadData();
        } catch {
            message.error('添加失败');
        }
    };

    const columns = [
        { title: '交易ID', dataIndex: 'id', key: 'id' },
        { title: '摊位编号', dataIndex: 'stall_number', key: 'stall_number' },
        { title: '交易金额', dataIndex: 'amount', key: 'amount', render: val => `¥${val}` },
        { title: '交易时间', dataIndex: 'transaction_time', key: 'transaction_time' },
    ];

    return (
        <div>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                <h2>交易记录表</h2>
                <Button type="primary" onClick={() => setIsModalVisible(true)}>记账 (新增交易)</Button>
            </div>
            <Table columns={columns} dataSource={transactions} rowKey="id" loading={loading} bordered />

            <Modal title="新增交易记录" open={isModalVisible} onOk={handleAdd} onCancel={() => setIsModalVisible(false)}>
                <Form form={form} layout="vertical">
                    <Form.Item name="stall_id" label="交易摊位" rules={[{ required: true, message: '必须选择摊位' }]}>
                        <Select placeholder="选择产生交易的摊位">
                            {stalls.map(s => (
                                <Option key={s.id} value={s.id}>
                                    {s.stall_number} (摊主: {s.vendor_name})
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item name="amount" label="交易金额" rules={[{ required: true, message: '请输入金额' }]}>
                        <InputNumber style={{ width: '100%' }} min={0.01} step={0.01} prefix="¥" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default TransactionList;