import React, { useState } from 'react';
import styled from 'styled-components';

const SearchContainer = styled.div`
  margin-bottom: 30px;
`;

const SearchForm = styled.form`
  display: flex;
  gap: 12px;
  max-width: 600px;
  margin: 0 auto;
`;

const SearchInput = styled.input`
  flex: 1;
  padding: 12px 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 1rem;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  
  &::placeholder {
    color: rgba(255, 255, 255, 0.7);
  }
  
  &:focus {
    outline: none;
    border-color: rgba(255, 255, 255, 0.8);
    background: rgba(255, 255, 255, 0.2);
  }
`;

const SearchButton = styled.button`
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const SearchTypeSelector = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  justify-content: center;
`;

const SearchTypeButton = styled.button`
  padding: 8px 16px;
  background: ${props => props.active ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.3)'};
  color: ${props => props.active ? '#1f2937' : 'white'};
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.8);
    color: #1f2937;
  }
`;

const SearchBar = ({ onSearch, loading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('transaction');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      onSearch(searchTerm.trim(), searchType);
    }
  };

  const getPlaceholder = () => {
    switch (searchType) {
      case 'transaction':
        return '输入交易哈希进行搜索...';
      case 'address':
        return '输入地址进行搜索...';
      case 'block':
        return '输入区块号进行搜索...';
      default:
        return '输入搜索内容...';
    }
  };

  return (
    <SearchContainer>
      <SearchTypeSelector>
        <SearchTypeButton
          active={searchType === 'transaction'}
          onClick={() => setSearchType('transaction')}
        >
          交易哈希
        </SearchTypeButton>
        <SearchTypeButton
          active={searchType === 'address'}
          onClick={() => setSearchType('address')}
        >
          地址
        </SearchTypeButton>
        <SearchTypeButton
          active={searchType === 'block'}
          onClick={() => setSearchType('block')}
        >
          区块号
        </SearchTypeButton>
      </SearchTypeSelector>
      
      <SearchForm onSubmit={handleSubmit}>
        <SearchInput
          type="text"
          placeholder={getPlaceholder()}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          disabled={loading}
        />
        <SearchButton type="submit" disabled={loading || !searchTerm.trim()}>
          {loading ? '搜索中...' : '搜索'}
        </SearchButton>
      </SearchForm>
    </SearchContainer>
  );
};

export default SearchBar;
