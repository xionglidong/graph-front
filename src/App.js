import React, { useState } from 'react';
import { useQuery } from 'react-query';
import styled from 'styled-components';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import DataRetrievedList from './components/DataRetrievedList';
import DataStoredList from './components/DataStoredList';
import OwnershipTransferredList from './components/OwnershipTransferredList';
import StatsChart from './components/StatsChart';
import { 
  getDataRetrieved, 
  getDataStored, 
  getOwnershipTransferred,
  searchEventByTransactionHash,
  searchDataRetrievedByAddress,
  searchDataStoredByAddress,
  getEventsByTimeRange,
  getStats 
} from './services/graphApi';

const AppContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
`;

const MainContent = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-bottom: 30px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const SearchResult = styled.div`
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
`;

const NoResult = styled.div`
  text-align: center;
  padding: 40px;
  color: #666;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  margin-bottom: 20px;
`;

const TabContainer = styled.div`
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
`;

const Tab = styled.button`
  padding: 10px 20px;
  background: ${props => props.active ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.3)'};
  color: ${props => props.active ? '#1f2937' : 'white'};
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.8);
    color: #1f2937;
  }
`;

function App() {
  const [searchResult, setSearchResult] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('retrieved');

  // 获取统计数据
  const { data: stats } = useQuery('stats', getStats, {
    refetchInterval: 30000, // 每30秒刷新一次
  });

  // 获取数据检索事件
  const { 
    data: dataRetrievedData, 
    isLoading: dataRetrievedLoading, 
    error: dataRetrievedError 
  } = useQuery('dataRetrieved', () => getDataRetrieved(20), {
    refetchInterval: 10000, // 每10秒刷新一次
  });

  // 获取数据存储事件
  const { 
    data: dataStoredData, 
    isLoading: dataStoredLoading, 
    error: dataStoredError 
  } = useQuery('dataStored', () => getDataStored(20), {
    refetchInterval: 12000, // 每12秒刷新一次
  });

  // 获取所有权转移事件
  const { 
    data: ownershipTransferredData, 
    isLoading: ownershipTransferredLoading, 
    error: ownershipTransferredError 
  } = useQuery('ownershipTransferred', () => getOwnershipTransferred(20), {
    refetchInterval: 15000, // 每15秒刷新一次
  });

  // 搜索功能
  const handleSearch = async (searchTerm, searchType) => {
    setSearchLoading(true);
    try {
      let result;
      
      switch (searchType) {
        case 'transaction':
          result = await searchEventByTransactionHash(searchTerm);
          break;
        case 'address':
          // 搜索地址相关的事件
          const [retrievedResult, storedResult] = await Promise.all([
            searchDataRetrievedByAddress(searchTerm),
            searchDataStoredByAddress(searchTerm)
          ]);
          result = {
            dataRetrieveds: retrievedResult.dataRetrieveds || [],
            dataStoreds: storedResult.dataStoreds || [],
            ownershipTransferreds: []
          };
          break;
        case 'block':
          // 根据区块号搜索（这里需要根据实际API调整）
          const blockNumber = parseInt(searchTerm);
          if (!isNaN(blockNumber)) {
            // 这里可以根据区块号范围搜索事件
            const endTime = Math.floor(Date.now() / 1000);
            const startTime = endTime - 3600; // 搜索最近1小时
            result = await getEventsByTimeRange(startTime, endTime, 50);
          } else {
            throw new Error('无效的区块号');
          }
          break;
        default:
          throw new Error('不支持的搜索类型');
      }
      
      setSearchResult(result);
    } catch (error) {
      setSearchResult(null);
      console.error('搜索失败:', error);
    } finally {
      setSearchLoading(false);
    }
  };

  const formatAddress = (address) => {
    if (!address) return '--';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '--';
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleString('zh-CN');
  };

  const renderSearchResult = () => {
    if (!searchResult) return null;

    const { dataRetrieveds, dataStoreds, ownershipTransferreds } = searchResult;
    const allEvents = [
      ...(dataRetrieveds || []),
      ...(dataStoreds || []),
      ...(ownershipTransferreds || [])
    ];

    if (allEvents.length === 0) {
      return <NoResult>未找到相关事件</NoResult>;
    }

    return (
      <SearchResult>
        <h2 style={{ marginBottom: '20px', color: '#1f2937' }}>搜索结果</h2>
        {allEvents.map((event, index) => (
          <div key={`${event.id}-${index}`} style={{ marginBottom: '16px', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div><strong>事件ID:</strong> {formatAddress(event.id)}</div>
              <div><strong>区块号:</strong> {event.blockNumber || '--'}</div>
              <div><strong>交易哈希:</strong> {formatAddress(event.transactionHash)}</div>
              <div><strong>时间:</strong> {formatTimestamp(event.blockTimestamp)}</div>
              {event.requester && <div><strong>请求者:</strong> {formatAddress(event.requester)}</div>}
              {event.owner && <div><strong>所有者:</strong> {formatAddress(event.owner)}</div>}
              {event.previousOwner && <div><strong>前所有者:</strong> {formatAddress(event.previousOwner)}</div>}
              {event.newOwner && <div><strong>新所有者:</strong> {formatAddress(event.newOwner)}</div>}
              {event.data && <div><strong>数据:</strong> {event.data.length > 50 ? `${event.data.slice(0, 50)}...` : event.data}</div>}
            </div>
          </div>
        ))}
      </SearchResult>
    );
  };

  return (
    <AppContainer>
      <Header stats={{
        latestBlock: stats?._meta?.block?.number || '--',
        totalTransactions: '实时更新',
        activeAddresses: '实时更新'
      }} />
      
      <MainContent>
        <SearchBar onSearch={handleSearch} loading={searchLoading} />
        
        {/* 搜索结果 */}
        {renderSearchResult()}

        {searchLoading && (
          <NoResult>正在搜索事件...</NoResult>
        )}

        {/* 统计图表 */}
        <div className="card">
          <StatsChart 
            dataRetrieved={dataRetrievedData?.dataRetrieveds} 
            dataStored={dataStoredData?.dataStoreds}
            ownershipTransferred={ownershipTransferredData?.ownershipTransferreds}
          />
        </div>

        {/* 事件数据 */}
        <div className="card">
          <TabContainer>
            <Tab 
              active={activeTab === 'retrieved'} 
              onClick={() => setActiveTab('retrieved')}
            >
              数据检索事件
            </Tab>
            <Tab 
              active={activeTab === 'stored'} 
              onClick={() => setActiveTab('stored')}
            >
              数据存储事件
            </Tab>
            <Tab 
              active={activeTab === 'ownership'} 
              onClick={() => setActiveTab('ownership')}
            >
              所有权转移事件
            </Tab>
          </TabContainer>

          {activeTab === 'retrieved' && (
            <DataRetrievedList 
              events={dataRetrievedData?.dataRetrieveds}
              loading={dataRetrievedLoading}
              error={dataRetrievedError}
            />
          )}
          
          {activeTab === 'stored' && (
            <DataStoredList 
              events={dataStoredData?.dataStoreds}
              loading={dataStoredLoading}
              error={dataStoredError}
            />
          )}
          
          {activeTab === 'ownership' && (
            <OwnershipTransferredList 
              events={ownershipTransferredData?.ownershipTransferreds}
              loading={ownershipTransferredLoading}
              error={ownershipTransferredError}
            />
          )}
        </div>
      </MainContent>
    </AppContainer>
  );
}

export default App;
