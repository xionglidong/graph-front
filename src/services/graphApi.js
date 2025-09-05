import axios from 'axios';

const GRAPH_ENDPOINT = 'https://api.studio.thegraph.com/query/119416/sepolia/v0.0.1';

// 创建axios实例
const graphApi = axios.create({
  baseURL: GRAPH_ENDPOINT,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 通用GraphQL查询函数
export const queryGraph = async (query, variables = {}) => {
  try {
    const response = await graphApi.post('', {
      query,
      variables,
    });
    
    if (response.data.errors) {
      throw new Error(response.data.errors[0].message);
    }
    
    return response.data.data;
  } catch (error) {
    console.error('GraphQL查询错误:', error);
    throw error;
  }
};

// 获取数据检索事件
export const getDataRetrieved = async (limit = 20, skip = 0) => {
  const query = `
    query GetDataRetrieved($limit: Int!, $skip: Int!) {
      dataRetrieveds(first: $limit, skip: $skip, orderBy: blockTimestamp, orderDirection: desc) {
        id
        requester
        data
        timestamp
        blockNumber
        blockTimestamp
        transactionHash
      }
    }
  `;
  
  return await queryGraph(query, { limit, skip });
};

// 获取数据存储事件
export const getDataStored = async (limit = 20, skip = 0) => {
  const query = `
    query GetDataStored($limit: Int!, $skip: Int!) {
      dataStoreds(first: $limit, skip: $skip, orderBy: blockTimestamp, orderDirection: desc) {
        id
        owner
        data
        timestamp
        blockNumber
        blockTimestamp
        transactionHash
      }
    }
  `;
  
  return await queryGraph(query, { limit, skip });
};

// 获取所有权转移事件
export const getOwnershipTransferred = async (limit = 20, skip = 0) => {
  const query = `
    query GetOwnershipTransferred($limit: Int!, $skip: Int!) {
      ownershipTransferreds(first: $limit, skip: $skip, orderBy: blockTimestamp, orderDirection: desc) {
        id
        previousOwner
        newOwner
        blockNumber
        blockTimestamp
        transactionHash
      }
    }
  `;
  
  return await queryGraph(query, { limit, skip });
};

// 根据地址搜索数据检索事件
export const searchDataRetrievedByAddress = async (address, limit = 20) => {
  const query = `
    query SearchDataRetrievedByAddress($address: Bytes!, $limit: Int!) {
      dataRetrieveds(where: { requester: $address }, first: $limit, orderBy: blockTimestamp, orderDirection: desc) {
        id
        requester
        data
        timestamp
        blockNumber
        blockTimestamp
        transactionHash
      }
    }
  `;
  
  return await queryGraph(query, { address, limit });
};

// 根据地址搜索数据存储事件
export const searchDataStoredByAddress = async (address, limit = 20) => {
  const query = `
    query SearchDataStoredByAddress($address: Bytes!, $limit: Int!) {
      dataStoreds(where: { owner: $address }, first: $limit, orderBy: blockTimestamp, orderDirection: desc) {
        id
        owner
        data
        timestamp
        blockNumber
        blockTimestamp
        transactionHash
      }
    }
  `;
  
  return await queryGraph(query, { address, limit });
};

// 根据交易哈希搜索特定事件
export const searchEventByTransactionHash = async (transactionHash) => {
  const query = `
    query SearchEventByTransactionHash($transactionHash: Bytes!) {
      dataRetrieveds(where: { transactionHash: $transactionHash }) {
        id
        requester
        data
        timestamp
        blockNumber
        blockTimestamp
        transactionHash
      }
      dataStoreds(where: { transactionHash: $transactionHash }) {
        id
        owner
        data
        timestamp
        blockNumber
        blockTimestamp
        transactionHash
      }
      ownershipTransferreds(where: { transactionHash: $transactionHash }) {
        id
        previousOwner
        newOwner
        blockNumber
        blockTimestamp
        transactionHash
      }
    }
  `;
  
  return await queryGraph(query, { transactionHash });
};

// 获取统计信息
export const getStats = async () => {
  const query = `
    query GetStats {
      _meta {
        block {
          number
        }
      }
      dataRetrieveds(first: 1, orderBy: blockTimestamp, orderDirection: desc) {
        id
        blockTimestamp
      }
      dataStoreds(first: 1, orderBy: blockTimestamp, orderDirection: desc) {
        id
        blockTimestamp
      }
      ownershipTransferreds(first: 1, orderBy: blockTimestamp, orderDirection: desc) {
        id
        blockTimestamp
      }
    }
  `;
  
  return await queryGraph(query);
};

// 获取数据检索事件总数
export const getDataRetrievedCount = async () => {
  const query = `
    query GetDataRetrievedCount {
      dataRetrieveds(first: 1) {
        id
      }
    }
  `;
  
  return await queryGraph(query);
};

// 获取数据存储事件总数
export const getDataStoredCount = async () => {
  const query = `
    query GetDataStoredCount {
      dataStoreds(first: 1) {
        id
      }
    }
  `;
  
  return await queryGraph(query);
};

// 获取所有权转移事件总数
export const getOwnershipTransferredCount = async () => {
  const query = `
    query GetOwnershipTransferredCount {
      ownershipTransferreds(first: 1) {
        id
      }
    }
  `;
  
  return await queryGraph(query);
};

// 根据时间范围搜索事件
export const getEventsByTimeRange = async (startTime, endTime, limit = 50) => {
  const query = `
    query GetEventsByTimeRange($startTime: BigInt!, $endTime: BigInt!, $limit: Int!) {
      dataRetrieveds(where: { blockTimestamp_gte: $startTime, blockTimestamp_lte: $endTime }, first: $limit, orderBy: blockTimestamp, orderDirection: desc) {
        id
        requester
        data
        timestamp
        blockNumber
        blockTimestamp
        transactionHash
      }
      dataStoreds(where: { blockTimestamp_gte: $startTime, blockTimestamp_lte: $endTime }, first: $limit, orderBy: blockTimestamp, orderDirection: desc) {
        id
        owner
        data
        timestamp
        blockNumber
        blockTimestamp
        transactionHash
      }
      ownershipTransferreds(where: { blockTimestamp_gte: $startTime, blockTimestamp_lte: $endTime }, first: $limit, orderBy: blockTimestamp, orderDirection: desc) {
        id
        previousOwner
        newOwner
        blockNumber
        blockTimestamp
        transactionHash
      }
    }
  `;
  
  return await queryGraph(query, { startTime, endTime, limit });
};
