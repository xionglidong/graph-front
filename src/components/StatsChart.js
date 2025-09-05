import React from 'react';
import styled from 'styled-components';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const ChartContainer = styled.div`
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
`;

const ChartTitle = styled.h3`
  margin-bottom: 20px;
  color: #1f2937;
  font-size: 1.2rem;
  font-weight: 600;
`;

const ChartGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const StatsChart = ({ dataRetrieved, dataStored, ownershipTransferred }) => {
  // 处理数据检索事件数据用于图表显示
  const processDataRetrievedData = () => {
    if (!dataRetrieved || dataRetrieved.length === 0) return [];
    
    const hourlyData = {};
    
    dataRetrieved.forEach(event => {
      if (event.blockTimestamp) {
        const date = new Date(parseInt(event.blockTimestamp) * 1000);
        const hour = date.getHours();
        const key = `${date.getDate()}/${date.getMonth() + 1} ${hour}:00`;
        
        if (!hourlyData[key]) {
          hourlyData[key] = {
            time: key,
            retrieved: 0,
            stored: 0,
            ownership: 0
          };
        }
        
        hourlyData[key].retrieved += 1;
      }
    });
    
    return Object.values(hourlyData).slice(-10); // 只显示最近10个数据点
  };

  // 处理数据存储事件数据
  const processDataStoredData = () => {
    if (!dataStored || dataStored.length === 0) return [];
    
    const hourlyData = {};
    
    dataStored.forEach(event => {
      if (event.blockTimestamp) {
        const date = new Date(parseInt(event.blockTimestamp) * 1000);
        const hour = date.getHours();
        const key = `${date.getDate()}/${date.getMonth() + 1} ${hour}:00`;
        
        if (!hourlyData[key]) {
          hourlyData[key] = {
            time: key,
            retrieved: 0,
            stored: 0,
            ownership: 0
          };
        }
        
        hourlyData[key].stored += 1;
      }
    });
    
    return Object.values(hourlyData).slice(-10);
  };

  // 处理所有权转移事件数据
  const processOwnershipData = () => {
    if (!ownershipTransferred || ownershipTransferred.length === 0) return [];
    
    const hourlyData = {};
    
    ownershipTransferred.forEach(event => {
      if (event.blockTimestamp) {
        const date = new Date(parseInt(event.blockTimestamp) * 1000);
        const hour = date.getHours();
        const key = `${date.getDate()}/${date.getMonth() + 1} ${hour}:00`;
        
        if (!hourlyData[key]) {
          hourlyData[key] = {
            time: key,
            retrieved: 0,
            stored: 0,
            ownership: 0
          };
        }
        
        hourlyData[key].ownership += 1;
      }
    });
    
    return Object.values(hourlyData).slice(-10);
  };

  // 合并所有事件数据
  const processCombinedData = () => {
    const retrievedData = processDataRetrievedData();
    const storedData = processDataStoredData();
    const ownershipData = processOwnershipData();
    
    const combinedData = {};
    
    // 合并数据检索事件
    retrievedData.forEach(item => {
      combinedData[item.time] = { ...item };
    });
    
    // 合并数据存储事件
    storedData.forEach(item => {
      if (combinedData[item.time]) {
        combinedData[item.time].stored = item.stored;
      } else {
        combinedData[item.time] = { ...item };
      }
    });
    
    // 合并所有权转移事件
    ownershipData.forEach(item => {
      if (combinedData[item.time]) {
        combinedData[item.time].ownership = item.ownership;
      } else {
        combinedData[item.time] = { ...item };
      }
    });
    
    return Object.values(combinedData);
  };

  // 处理事件类型分布数据
  const processEventTypeData = () => {
    const retrievedCount = dataRetrieved?.length || 0;
    const storedCount = dataStored?.length || 0;
    const ownershipCount = ownershipTransferred?.length || 0;
    
    return [
      { name: '数据检索', value: retrievedCount, color: '#0088FE' },
      { name: '数据存储', value: storedCount, color: '#00C49F' },
      { name: '所有权转移', value: ownershipCount, color: '#FFBB28' }
    ].filter(item => item.value > 0);
  };

  // 处理区块分布数据
  const processBlockDistributionData = () => {
    const allEvents = [
      ...(dataRetrieved || []),
      ...(dataStored || []),
      ...(ownershipTransferred || [])
    ];
    
    const blockCounts = {};
    
    allEvents.forEach(event => {
      const blockNumber = event.blockNumber;
      if (blockNumber) {
        blockCounts[blockNumber] = (blockCounts[blockNumber] || 0) + 1;
      }
    });
    
    return Object.entries(blockCounts)
      .map(([block, count]) => ({ block: `#${block}`, count }))
      .sort((a, b) => parseInt(b.block.slice(1)) - parseInt(a.block.slice(1)))
      .slice(0, 10);
  };

  const combinedData = processCombinedData();
  const eventTypeData = processEventTypeData();
  const blockDistributionData = processBlockDistributionData();

  return (
    <div>
      <ChartTitle>链上事件统计</ChartTitle>
      
      <ChartGrid>
        <ChartContainer>
          <h4 style={{ marginBottom: '15px', color: '#1f2937' }}>事件趋势</h4>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={combinedData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="retrieved" stroke="#0088FE" strokeWidth={2} name="数据检索" />
              <Line type="monotone" dataKey="stored" stroke="#00C49F" strokeWidth={2} name="数据存储" />
              <Line type="monotone" dataKey="ownership" stroke="#FFBB28" strokeWidth={2} name="所有权转移" />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer>
          <h4 style={{ marginBottom: '15px', color: '#1f2937' }}>事件类型分布</h4>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={eventTypeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={60}
                fill="#8884d8"
                dataKey="value"
              >
                {eventTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </ChartGrid>

      <ChartContainer>
        <h4 style={{ marginBottom: '15px', color: '#1f2937' }}>区块事件分布</h4>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={blockDistributionData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="block" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#82ca9d" />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
};

export default StatsChart;
