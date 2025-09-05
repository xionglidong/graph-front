import React from 'react';
import styled from 'styled-components';

const HeaderContainer = styled.header`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  padding: 20px 0;
  margin-bottom: 30px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
`;

const HeaderContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Logo = styled.h1`
  color: white;
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
`;

const Subtitle = styled.p`
  color: rgba(255, 255, 255, 0.8);
  margin: 5px 0 0 0;
  font-size: 1rem;
`;

const Stats = styled.div`
  display: flex;
  gap: 20px;
  color: white;
`;

const StatItem = styled.div`
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 5px;
`;

const StatLabel = styled.div`
  font-size: 0.8rem;
  opacity: 0.8;
`;

const Header = ({ stats }) => {
  return (
    <HeaderContainer>
      <HeaderContent>
        <div>
          <Logo>Sepolia Graph</Logo>
          <Subtitle>实时链上数据展示平台</Subtitle>
        </div>
        <Stats>
          <StatItem>
            <StatValue>{stats?.latestBlock || '--'}</StatValue>
            <StatLabel>最新区块</StatLabel>
          </StatItem>
          <StatItem>
            <StatValue>{stats?.totalTransactions || '--'}</StatValue>
            <StatLabel>总交易数</StatLabel>
          </StatItem>
          <StatItem>
            <StatValue>{stats?.activeAddresses || '--'}</StatValue>
            <StatLabel>活跃地址</StatLabel>
          </StatItem>
        </Stats>
      </HeaderContent>
    </HeaderContainer>
  );
};

export default Header;
