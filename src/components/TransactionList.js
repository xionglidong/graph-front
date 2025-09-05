import React from 'react';
import styled from 'styled-components';

const TransactionCard = styled.div`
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

const TransactionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;

const TransactionHash = styled.div`
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  color: #2563eb;
  font-weight: 600;
`;

const TransactionTime = styled.div`
  font-size: 0.8rem;
  color: #6b7280;
`;

const TransactionDetails = styled.div`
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

const TransactionFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
`;

const GasInfo = styled.div`
  display: flex;
  gap: 16px;
  font-size: 0.8rem;
  color: #6b7280;
`;

const ValueDisplay = styled.div`
  font-weight: 600;
  color: #059669;
  font-size: 1rem;
`;

const formatAddress = (address) => {
  if (!address) return '--';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

const formatValue = (value) => {
  if (!value) return '0 ETH';
  const ethValue = parseFloat(value) / Math.pow(10, 18);
  return `${ethValue.toFixed(6)} ETH`;
};

const formatTimestamp = (timestamp) => {
  if (!timestamp) return '--';
  const date = new Date(parseInt(timestamp) * 1000);
  return date.toLocaleString('zh-CN');
};

const formatGasPrice = (gasPrice) => {
  if (!gasPrice) return '--';
  const gwei = parseFloat(gasPrice) / Math.pow(10, 9);
  return `${gwei.toFixed(2)} Gwei`;
};

const TransactionList = ({ transactions, loading, error }) => {
  if (loading) {
    return <div className="loading">正在加载交易数据...</div>;
  }

  if (error) {
    return <div className="error">加载失败: {error.message}</div>;
  }

  if (!transactions || transactions.length === 0) {
    return <div className="loading">暂无交易数据</div>;
  }

  return (
    <div>
      <h2 style={{ marginBottom: '20px', color: 'white' }}>最新交易</h2>
      {transactions.map((tx) => (
        <TransactionCard key={tx.id}>
          <TransactionHeader>
            <TransactionHash>{formatAddress(tx.hash)}</TransactionHash>
            <TransactionTime>{formatTimestamp(tx.timestamp)}</TransactionTime>
          </TransactionHeader>
          
          <TransactionDetails>
            <DetailItem>
              <DetailLabel>发送方</DetailLabel>
              <DetailValue>{formatAddress(tx.from)}</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>接收方</DetailLabel>
              <DetailValue>{formatAddress(tx.to)}</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>区块号</DetailLabel>
              <DetailValue>{tx.blockNumber || '--'}</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>交易值</DetailLabel>
              <DetailValue>{formatValue(tx.value)}</DetailValue>
            </DetailItem>
          </TransactionDetails>
          
          <TransactionFooter>
            <GasInfo>
              <span>Gas使用: {tx.gasUsed || '--'}</span>
              <span>Gas价格: {formatGasPrice(tx.gasPrice)}</span>
            </GasInfo>
            <ValueDisplay>{formatValue(tx.value)}</ValueDisplay>
          </TransactionFooter>
        </TransactionCard>
      ))}
    </div>
  );
};

export default TransactionList;
