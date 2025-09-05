import React from 'react';
import styled from 'styled-components';

const EventCard = styled.div`
  background: white;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
`;

const EventHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;

const EventId = styled.div`
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  color: #2563eb;
  font-weight: 600;
`;

const EventTime = styled.div`
  font-size: 0.8rem;
  color: #6b7280;
`;

const EventDetails = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
`;

const DetailItem = styled.div`
  display: flex;
  flex-direction: column;
`;

const DetailLabel = styled.span`
  font-size: 0.8rem;
  color: #6b7280;
  margin-bottom: 4px;
`;

const DetailValue = styled.span`
  font-size: 0.9rem;
  color: #1f2937;
  font-weight: 500;
  word-break: break-all;
`;

const EventFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
`;

const DataPreview = styled.div`
  font-size: 0.8rem;
  color: #6b7280;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const BlockInfo = styled.div`
  display: flex;
  gap: 16px;
  font-size: 0.8rem;
  color: #6b7280;
`;

const formatAddress = (address) => {
  if (!address) return '--';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

const formatTimestamp = (timestamp) => {
  if (!timestamp) return '--';
  const date = new Date(parseInt(timestamp) * 1000);
  return date.toLocaleString('zh-CN');
};

const formatData = (data) => {
  if (!data) return '--';
  if (data.length > 50) {
    return `${data.slice(0, 50)}...`;
  }
  return data;
};

const DataRetrievedList = ({ events, loading, error }) => {
  if (loading) {
    return <div className="loading">正在加载数据检索事件...</div>;
  }

  if (error) {
    return <div className="error">加载失败: {error.message}</div>;
  }

  if (!events || events.length === 0) {
    return <div className="loading">暂无数据检索事件</div>;
  }

  return (
    <div>
      <h2 style={{ marginBottom: '20px', color: 'white' }}>数据检索事件</h2>
      {events.map((event) => (
        <EventCard key={event.id}>
          <EventHeader>
            <EventId>{formatAddress(event.id)}</EventId>
            <EventTime>{formatTimestamp(event.blockTimestamp)}</EventTime>
          </EventHeader>
          
          <EventDetails>
            <DetailItem>
              <DetailLabel>请求者地址</DetailLabel>
              <DetailValue>{formatAddress(event.requester)}</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>区块号</DetailLabel>
              <DetailValue>{event.blockNumber || '--'}</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>交易哈希</DetailLabel>
              <DetailValue>{formatAddress(event.transactionHash)}</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>时间戳</DetailLabel>
              <DetailValue>{formatTimestamp(event.timestamp)}</DetailValue>
            </DetailItem>
          </EventDetails>
          
          <EventFooter>
            <DataPreview>
              <strong>数据内容:</strong> {formatData(event.data)}
            </DataPreview>
            <BlockInfo>
              <span>区块: {event.blockNumber || '--'}</span>
            </BlockInfo>
          </EventFooter>
        </EventCard>
      ))}
    </div>
  );
};

export default DataRetrievedList;
