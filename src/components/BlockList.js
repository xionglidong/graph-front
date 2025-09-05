import React from 'react';
import styled from 'styled-components';

const BlockCard = styled.div`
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

const BlockHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;

const BlockNumber = styled.div`
  font-size: 1.2rem;
  font-weight: 700;
  color: #1f2937;
`;

const BlockTime = styled.div`
  font-size: 0.8rem;
  color: #6b7280;
`;

const BlockDetails = styled.div`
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

const BlockFooter = styled.div`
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

const TransactionCount = styled.div`
  font-weight: 600;
  color: #2563eb;
  font-size: 1rem;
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

const formatHash = (hash) => {
  if (!hash) return '--';
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
};

const formatGas = (gas) => {
  if (!gas) return '--';
  return parseInt(gas).toLocaleString();
};

const BlockList = ({ blocks, loading, error }) => {
  if (loading) {
    return <div className="loading">正在加载区块数据...</div>;
  }

  if (error) {
    return <div className="error">加载失败: {error.message}</div>;
  }

  if (!blocks || blocks.length === 0) {
    return <div className="loading">暂无区块数据</div>;
  }

  return (
    <div>
      <h2 style={{ marginBottom: '20px', color: 'white' }}>最新区块</h2>
      {blocks.map((block) => (
        <BlockCard key={block.id}>
          <BlockHeader>
            <BlockNumber>区块 #{block.number}</BlockNumber>
            <BlockTime>{formatTimestamp(block.timestamp)}</BlockTime>
          </BlockHeader>
          
          <BlockDetails>
            <DetailItem>
              <DetailLabel>区块哈希</DetailLabel>
              <DetailValue>{formatHash(block.hash)}</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>父区块哈希</DetailLabel>
              <DetailValue>{formatHash(block.parentHash)}</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>矿工地址</DetailLabel>
              <DetailValue>{formatAddress(block.miner)}</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>Gas限制</DetailLabel>
              <DetailValue>{formatGas(block.gasLimit)}</DetailValue>
            </DetailItem>
          </BlockDetails>
          
          <BlockFooter>
            <GasInfo>
              <span>Gas使用: {formatGas(block.gasUsed)}</span>
              <span>使用率: {block.gasLimit ? Math.round((block.gasUsed / block.gasLimit) * 100) : 0}%</span>
            </GasInfo>
            <TransactionCount>
              {block.transactions?.length || 0} 笔交易
            </TransactionCount>
          </BlockFooter>
        </BlockCard>
      ))}
    </div>
  );
};

export default BlockList;
