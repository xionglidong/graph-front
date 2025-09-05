# Sepolia Graph 数据展示平台

这是一个基于React的Web应用程序，用于展示Sepolia测试网的链上事件数据。该应用通过The Graph的GraphQL API获取实时区块链事件数据，并提供直观的用户界面来查看数据检索、数据存储和所有权转移事件。

## 功能特性

- 🔍 **实时事件展示**: 显示最新的数据检索、数据存储和所有权转移事件
- 📊 **数据可视化**: 使用图表展示事件趋势、类型分布等统计信息
- 🔎 **多维度搜索**: 支持按交易哈希、地址、区块号搜索事件
- 📱 **响应式设计**: 支持桌面和移动设备
- ⚡ **自动刷新**: 数据定期自动更新，保持实时性
- 🎨 **现代UI**: 使用渐变背景和毛玻璃效果的美观界面
- 📋 **标签页切换**: 支持在不同事件类型间快速切换

## 技术栈

- **前端框架**: React 18
- **状态管理**: React Query (TanStack Query)
- **样式**: Styled Components
- **图表库**: Recharts
- **HTTP客户端**: Axios
- **构建工具**: Create React App

## 安装和运行

### 前置要求

- Node.js (版本 14 或更高)
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm start
```

应用将在 `http://localhost:3000` 启动。

### 构建生产版本

```bash
npm run build
```

## 项目结构

```
src/
├── components/          # React组件
│   ├── Header.js       # 页面头部组件
│   ├── SearchBar.js    # 搜索栏组件
│   ├── DataRetrievedList.js  # 数据检索事件列表组件
│   ├── DataStoredList.js     # 数据存储事件列表组件
│   ├── OwnershipTransferredList.js  # 所有权转移事件列表组件
│   └── StatsChart.js   # 统计图表组件
├── services/           # API服务
│   └── graphApi.js     # The Graph API接口
├── App.js             # 主应用组件
├── index.js           # 应用入口
└── index.css          # 全局样式
```

## API接口

该应用使用The Graph的GraphQL API来获取Sepolia测试网数据：

- **端点**: `https://api.studio.thegraph.com/query/119416/sepolia/v0.0.1`
- **协议**: GraphQL
- **数据源**: Sepolia测试网

### 主要查询

- `getDataRetrieved`: 获取数据检索事件
- `getDataStored`: 获取数据存储事件
- `getOwnershipTransferred`: 获取所有权转移事件
- `searchEventByTransactionHash`: 根据交易哈希搜索事件
- `searchDataRetrievedByAddress`: 根据地址搜索数据检索事件
- `searchDataStoredByAddress`: 根据地址搜索数据存储事件
- `getEventsByTimeRange`: 根据时间范围搜索事件
- `getStats`: 获取统计信息

## 数据结构

### DataRetrieved (数据检索事件)
- `id`: 事件ID
- `requester`: 请求数据的地址
- `data`: 检索到的数据内容
- `timestamp`: 时间戳
- `blockNumber`: 区块号
- `blockTimestamp`: 区块时间戳
- `transactionHash`: 交易哈希

### DataStored (数据存储事件)
- `id`: 事件ID
- `owner`: 数据所有者地址
- `data`: 存储的数据内容
- `timestamp`: 时间戳
- `blockNumber`: 区块号
- `blockTimestamp`: 区块时间戳
- `transactionHash`: 交易哈希

### OwnershipTransferred (所有权转移事件)
- `id`: 事件ID
- `previousOwner`: 前一个所有者地址
- `newOwner`: 新所有者地址
- `blockNumber`: 区块号
- `blockTimestamp`: 区块时间戳
- `transactionHash`: 交易哈希

## 功能说明

### 事件展示
- **数据检索事件**: 显示用户请求数据的事件记录
- **数据存储事件**: 显示数据被存储到区块链的事件记录
- **所有权转移事件**: 显示合约所有权转移的事件记录

### 搜索功能
- **交易哈希搜索**: 通过交易哈希查找相关事件
- **地址搜索**: 通过地址查找该地址参与的所有事件
- **区块号搜索**: 通过区块号查找该区块中的事件

### 统计图表
- **事件趋势图**: 显示不同类型事件的时间趋势
- **事件类型分布**: 饼图显示各类型事件的占比
- **区块事件分布**: 柱状图显示各区块的事件数量

## 自定义配置

### 修改API端点

在 `src/services/graphApi.js` 中修改 `GRAPH_ENDPOINT` 常量：

```javascript
const GRAPH_ENDPOINT = 'your-graph-endpoint';
```

### 调整刷新频率

在 `src/App.js` 中修改 `refetchInterval` 参数：

```javascript
// 每10秒刷新数据检索事件
refetchInterval: 10000
```

### 修改事件数量限制

在各个查询函数中修改 `limit` 参数：

```javascript
// 获取20条数据检索事件
getDataRetrieved(20)
```

## 故障排除

### 常见问题

1. **API连接失败**
   - 检查网络连接
   - 验证API端点是否正确
   - 确认The Graph服务状态

2. **数据不显示**
   - 检查浏览器控制台错误信息
   - 验证GraphQL查询语法
   - 确认数据源是否可用

3. **图表不渲染**
   - 确保安装了所有依赖
   - 检查数据格式是否正确
   - 验证Recharts组件配置

4. **搜索功能异常**
   - 确认搜索参数格式正确
   - 检查API查询语法
   - 验证搜索类型是否支持

## 开发说明

### 添加新的事件类型

1. 在 `src/services/graphApi.js` 中添加新的查询函数
2. 在 `src/components/` 中创建对应的事件列表组件
3. 在 `src/App.js` 中集成新的组件和查询
4. 更新统计图表以包含新的事件类型

### 自定义样式

项目使用Styled Components进行样式管理，可以在各个组件文件中直接修改样式：

```javascript
const CustomComponent = styled.div`
  // 自定义样式
`;
```

## 贡献

欢迎提交Issue和Pull Request来改进这个项目。

## 许可证

MIT License

## 相关链接

- [The Graph官方文档](https://thegraph.com/docs/)
- [Sepolia测试网](https://sepolia.dev/)
- [React官方文档](https://reactjs.org/)
- [Recharts文档](https://recharts.org/)
- [Styled Components文档](https://styled-components.com/)
