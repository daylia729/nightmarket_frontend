import React from 'react';
import { Result, Button } from 'antd';

/**
 * 模块占位符页面。用于展示尚未完全实现的页面。
 * * @param {object} props - 属性对象
 * @param {string} props.title - 模块的标题，例如 "交易记录管理"
 */
const PlaceholderPage = ({ title }) => {
    return (
        <Result
            status="info"
            title={title || "模块管理"}
            subTitle={`
                这是【${title || "该模块"}】的页面。
                该模块的基础 CRUD 逻辑与摊主管理 (VendorList.jsx) 类似，
                你可以复制 VendorList 的代码结构，并修改 API 接口来快速实现它。
            `}
            extra={
                <Button type="primary" onClick={() => {
                    alert('请开始编写该模块的 API 调用和表格展示逻辑！');
                }}>
                    开始完善该模块
                </Button>
            }
        />
    );
};
export default PlaceholderPage;