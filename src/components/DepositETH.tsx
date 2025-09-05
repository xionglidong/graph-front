import { useEffect, useState } from "react";
import { ethers } from "ethers";
import ETHVaultABI from "../abis/ETHVault.json";
import { CONTRACT_ADDRESS, SUBGRAPH_URL } from "../utils/constants";

interface DepositRecord {
  from: string;
  amount: string;
  note: string;
  txHash: string;
  timestamp: string;
}

export default function DepositETH() {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");
  const [statusType, setStatusType] = useState<"success" | "error" | "info" | "loading">("info");
  const [history, setHistory] = useState<DepositRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [account, setAccount] = useState("");

  // 连接钱包
  async function connectWallet() {
    try {
      if (!(window as any).ethereum) {
        setStatus("请先安装 MetaMask！");
        setStatusType("error");
        return;
      }

      const provider = new ethers.BrowserProvider((window as any).ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      
      setAccount(address);
      setConnected(true);
      setStatus("钱包连接成功！");
      setStatusType("success");
      
      // 获取网络信息
      const network = await provider.getNetwork();
      console.log("Connected to network:", network.name, network.chainId);
    } catch (err: any) {
      console.error(err);
      setStatus("连接钱包失败: " + (err.message || err));
      setStatusType("error");
    }
  }

  // 调用合约 deposit
  async function deposit() {
    if (!connected) {
      setStatus("请先连接钱包！");
      setStatusType("error");
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setStatus("请输入有效的转账金额！");
      setStatusType("error");
      return;
    }

    setIsLoading(true);
    setStatus("正在发送交易...");
    setStatusType("loading");

    try {
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ETHVaultABI.abi, signer);

      const tx = await contract.deposit(note, {
        value: ethers.parseEther(amount),
      });

      setStatus(`交易已发送: ${tx.hash}`);
      setStatusType("info");
      
      await tx.wait();
      setStatus("✅ 交易确认成功！");
      setStatusType("success");

      // 清空表单
      setAmount("");
      setNote("");
      
      // 刷新历史
      await fetchHistory();
    } catch (err: any) {
      console.error(err);
      setStatus("❌ 交易失败: " + (err.message || err));
      setStatusType("error");
    } finally {
      setIsLoading(false);
    }
  }

  // 查询 The Graph Subgraph 历史
  async function fetchHistory() {
    setIsHistoryLoading(true);
    const query = `
      {
        deposits(first: 10, orderBy: timestamp, orderDirection: desc) {
          from
          amount
          note
          txHash
          timestamp
        }
      }
    `;

    try {
      const res = await fetch(SUBGRAPH_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setHistory(data.data?.deposits || []);
    } catch (err) {
      console.error("查询 Subgraph 出错", err);
      setStatus("查询历史记录失败");
      setStatusType("error");
    } finally {
      setIsHistoryLoading(false);
    }
  }

  // 格式化地址显示
  const formatAddress = (address: string) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // 格式化时间显示
  const formatTime = (timestamp: string) => {
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  useEffect(() => {
    fetchHistory();
    // 可选：轮询每 10 秒刷新
    const interval = setInterval(fetchHistory, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            ETH Vault
          </h1>
          <p className="text-gray-600">安全、便捷的以太坊存储平台</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* 左侧：转账表单 */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">发送交易</h2>
              {connected && (
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-600">{formatAddress(account)}</span>
                </div>
              )}
            </div>

            {!connected ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">连接钱包</h3>
                <p className="text-gray-600 mb-6">请先连接您的MetaMask钱包以开始使用</p>
                <button
                  onClick={connectWallet}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  连接 MetaMask
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    转账金额 (ETH)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.001"
                      placeholder="0.0"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-lg"
                    />
                    <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold">
                      ETH
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    备注信息
                  </label>
                  <textarea
                    placeholder="输入备注信息（可选）"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 resize-none"
                  />
                </div>

                <button
                  onClick={deposit}
                  disabled={isLoading || !amount}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      处理中...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      发送交易
                    </>
                  )}
                </button>

                {/* 状态显示 */}
                {status && (
                  <div className={`p-4 rounded-xl border-l-4 ${
                    statusType === "success" ? "bg-green-50 border-green-500 text-green-800" :
                    statusType === "error" ? "bg-red-50 border-red-500 text-red-800" :
                    statusType === "loading" ? "bg-blue-50 border-blue-500 text-blue-800" :
                    "bg-gray-50 border-gray-500 text-gray-800"
                  }`}>
                    <div className="flex items-center">
                      {statusType === "loading" && (
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      )}
                      <span className="text-sm font-medium break-words">{status}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 右侧：历史记录 */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">交易历史</h3>
              <button
                onClick={fetchHistory}
                disabled={isHistoryLoading}
                className="p-2 text-gray-500 hover:text-blue-600 transition-colors duration-200"
              >
                <svg className={`w-5 h-5 ${isHistoryLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>

            {isHistoryLoading ? (
              <div className="flex items-center justify-center py-12">
                <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <p className="text-gray-500">暂无交易记录</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {history.map((record, index) => (
                  <div key={index} className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-4 border border-gray-100 hover:shadow-md transition-all duration-200">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{formatAddress(record.from)}</p>
                          <p className="text-sm text-gray-500">{formatTime(record.timestamp)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg text-green-600">{ethers.formatEther(record.amount)} ETH</p>
                      </div>
                    </div>
                    
                    {record.note && (
                      <div className="mb-3">
                        <p className="text-sm text-gray-600 bg-white rounded-lg p-2 border">
                          <span className="font-medium">备注:</span> {record.note}
                        </p>
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>交易哈希: {formatAddress(record.txHash)}</span>
                      <button
                        onClick={() => window.open(`https://sepolia.etherscan.io/tx/${record.txHash}`, '_blank')}
                        className="text-blue-600 hover:text-blue-800 transition-colors duration-200"
                      >
                        查看详情
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
