import { createContext } from 'react';

// 单独导出 Context，以避免与 React 组件导出放在同一文件导致 Fast Refresh 警告
export const AuthContext = createContext();
