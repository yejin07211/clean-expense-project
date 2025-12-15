import React, { useState, useEffect, useMemo } from 'react';
import { 
  PlusCircle, 
  Trash2, 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  PieChart as PieChartIcon,
  List,
  CreditCard,
  Settings,
  X,
  Plus
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'];

// 기본 카테고리 데이터
const EXPENSE_CATEGORIES = ['식비', '교통', '쇼핑', '주거/통신', '의료/건강', '문화/여가', '교육', '경조사', '기타'];
const INCOME_CATEGORIES = ['월급', '부수입', '용돈', '금융소득', '기타'];
const DEFAULT_ASSETS = ['현금', '국민은행', '신한카드', '카카오뱅크'];

// 공용 카드 컴포넌트
const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-sm border border-slate-100 p-6 ${className}`}>
    {children}
  </div>
);

// 모달 컴포넌트
const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-fade-in-up">
        <div className="flex justify-between items-center p-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-800">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>
        <div className="p-4">
          {children}
        </div>
      </div>
    </div>
  );
};

const App = () => {
  // --- 상태 관리 ---
  
  // 1. 거래 내역
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('expense_tracker_v2_transactions');
    return saved ? JSON.parse(saved) : [
      { id: 1, date: '2023-10-25', desc: '점심 식사', amount: 12000, type: 'expense', category: '식비', asset: '신한카드' },
      { id: 2, date: '2023-10-24', desc: '월급', amount: 3500000, type: 'income', category: '월급', asset: '국민은행' },
    ];
  });

  // 2. 자산 목록 (사용자 커스텀 가능)
  const [assets, setAssets] = useState(() => {
    const saved = localStorage.getItem('expense_tracker_v2_assets');
    return saved ? JSON.parse(saved) : DEFAULT_ASSETS;
  });

  // 입력 폼 상태
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [selectedAsset, setSelectedAsset] = useState(assets[0]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // 모달 상태
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [newAssetInput, setNewAssetInput] = useState('');

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('expense_tracker_v2_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('expense_tracker_v2_assets', JSON.stringify(assets));
    // 자산이 삭제되어 현재 선택된 자산이 없어질 경우를 대비해 기본값 설정
    if (!assets.includes(selectedAsset) && assets.length > 0) {
      setSelectedAsset(assets[0]);
    }
  }, [assets, selectedAsset]);

  // --- 계산 로직 ---
  const summary = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, curr) => acc + curr.amount, 0);
    const expense = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, curr) => acc + curr.amount, 0);
    return { income, expense, balance: income - expense };
  }, [transactions]);

  const chartData = useMemo(() => {
    const expenseMap = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        if (expenseMap[t.category]) {
          expenseMap[t.category] += t.amount;
        } else {
          expenseMap[t.category] = t.amount;
        }
      });
    return Object.keys(expenseMap).map(key => ({
      name: key,
      value: expenseMap[key]
    })).filter(item => item.value > 0);
  }, [transactions]);

  // --- 핸들러 ---
  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!description || !amount) return;

    const newTransaction = {
      id: Date.now(),
      date,
      desc: description,
      amount: parseInt(amount),
      type,
      category,
      asset: selectedAsset
    };

    setTransactions([newTransaction, ...transactions]);
    setDescription('');
    setAmount('');
  };

  const handleDeleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const handleAddAsset = (e) => {
    e.preventDefault();
    if (newAssetInput && !assets.includes(newAssetInput)) {
      setAssets([...assets, newAssetInput]);
      setNewAssetInput('');
    }
  };

  const handleDeleteAsset = (assetToDelete) => {
    if (assets.length <= 1) {
      console.error("최소 하나의 자산은 있어야 합니다."); 
      return;
    }
    setAssets(assets.filter(a => a !== assetToDelete));
  };

  const formatCurrency = (val) => new Intl.NumberFormat('ko-KR').format(val) + '원';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* 헤더 */}
      <header className="bg-indigo-600 text-white p-4 shadow-lg sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="w-8 h-8" />
            <h1 className="text-xl font-bold">스마트 가계부</h1>
          </div>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-400 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium"
          >
            <Settings className="w-4 h-4" />
            자산 관리
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
        
        {/* 요약 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-none">
            <div className="flex items-center gap-3 mb-2 opacity-90">
              <Wallet className="w-5 h-5" />
              <span className="font-medium">현재 잔액</span>
            </div>
            <p className="text-3xl font-bold">{formatCurrency(summary.balance)}</p>
          </Card>
          <Card>
            <div className="flex items-center gap-3 mb-2 text-emerald-600">
              <TrendingUp className="w-5 h-5" />
              <span className="font-medium">총 수입</span>
            </div>
            <p className="text-2xl font-bold text-slate-700">+{formatCurrency(summary.income)}</p>
          </Card>
          <Card>
            <div className="flex items-center gap-3 mb-2 text-rose-500">
              <TrendingDown className="w-5 h-5" />
              <span className="font-medium">총 지출</span>
            </div>
            <p className="text-2xl font-bold text-slate-700">-{formatCurrency(summary.expense)}</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 입력 폼 & 차트 */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-indigo-600" />
                거래 추가
              </h2>
              <form onSubmit={handleAddTransaction} className="space-y-4">
                <div className="flex bg-slate-100 p-1 rounded-lg">
                  <button
                    type="button"
                    className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${type === 'expense' ? 'bg-white text-rose-500 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    onClick={() => { setType('expense'); setCategory(EXPENSE_CATEGORIES[0]); }}
                  >
                    지출
                  </button>
                  <button
                    type="button"
                    className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${type === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    onClick={() => { setType('income'); setCategory(INCOME_CATEGORIES[0]); }}
                  >
                    수입
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">날짜</label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">자산 (결제수단)</label>
                    <select
                      value={selectedAsset}
                      onChange={(e) => setSelectedAsset(e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                    >
                      {assets.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">카테고리</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                  >
                    {(type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">내용</label>
                  <input
                    type="text"
                    placeholder="내용 입력"
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">금액</label>
                  <input
                    type="number"
                    placeholder="0"
                    required
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 font-mono text-right text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-colors shadow-md flex items-center justify-center gap-2"
                >
                  <PlusCircle className="w-5 h-5" />
                  저장하기
                </button>
              </form>
            </Card>

            {chartData.length > 0 && (
              <Card>
                 <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <PieChartIcon className="w-5 h-5 text-indigo-600" />
                  지출 분석
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip formatter={(value) => formatCurrency(value)} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            )}
          </div>

          {/* 거래 내역 리스트 */}
          <div className="lg:col-span-2">
            <Card className="h-full min-h-[500px]">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <List className="w-5 h-5 text-indigo-600" />
                  거래 내역
                </h2>
                <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                  총 {transactions.length}건
                </span>
              </div>

              {transactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                  <CreditCard className="w-12 h-12 mb-2 opacity-50" />
                  <p>거래 내역이 없습니다.</p>
                </div>
              ) : (
                <div className="space-y-3 overflow-y-auto max-h-[600px] pr-2 custom-scrollbar">
                  {transactions.map((t) => (
                    <div
                      key={t.id}
                      className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white border border-slate-100 rounded-xl hover:border-indigo-100 hover:shadow-md transition-all gap-3 sm:gap-0"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl shrink-0 ${
                          t.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-500'
                        }`}>
                          {t.type === 'income' ? '+' : '-'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{t.desc}</p>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                            <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600">{t.category}</span>
                            <span className="bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded border border-indigo-100">
                              {t.asset || '자산미지정'}
                            </span>
                            <span className="text-slate-400">|</span>
                            <span>{t.date}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                        <span className={`font-bold text-lg ${
                          t.type === 'income' ? 'text-emerald-600' : 'text-rose-500'
                        }`}>
                          {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                        </span>
                        <button
                          onClick={() => handleDeleteTransaction(t.id)}
                          className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </main>

      {/* 자산 관리 설정 모달 */}
      <Modal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        title="자산(결제수단) 관리"
      >
        <div className="space-y-6">
          <form onSubmit={handleAddAsset} className="flex gap-2">
            <input 
              type="text" 
              placeholder="예: 현대카드, 비상금"
              value={newAssetInput}
              onChange={(e) => setNewAssetInput(e.target.value)}
              className="flex-1 p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
              autoFocus
            />
            <button 
              type="submit"
              className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </form>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {assets.map((asset) => (
              <div key={asset} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="font-medium text-slate-700">{asset}</span>
                <button 
                  onClick={() => handleDeleteAsset(asset)}
                  className="text-slate-400 hover:text-rose-500 transition-colors p-1"
                  title="삭제"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400 text-center">
            * 자산을 삭제해도 기존 거래 내역은 유지됩니다.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default App;