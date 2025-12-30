
import React, { useState } from 'react';
import { TrendingDown, Plus, Trash2, DollarSign } from 'lucide-react';
import { api } from '../services/api';
import { Expense } from '../types';
import CurrencyInput from '../components/CurrencyInput';

const Expenses: React.FC = () => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState(0);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const loadExpenses = async () => {
    try {
      const data = await api.getExpenses();
      setExpenses(data);
    } catch (error) {
      console.error(error);
    }
  };

  React.useEffect(() => {
    loadExpenses();
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || amount <= 0) return alert('Verifique os valores');

    try {
      await api.createExpense({
        description,
        amount,
        date: new Date().toISOString()
      });
      await loadExpenses();
      setDescription('');
      setAmount(0);
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      alert('Erro ao salvar despesa');
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-black overflow-hidden relative">
      <header className="px-6 py-4 shrink-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center z-10">
        <div>
          <h2 className="text-xl font-black uppercase tracking-tighter text-gray-900 dark:text-white flex items-center gap-2">
            <TrendingDown className="text-red-600" size={20} />
            Despesas
          </h2>
        </div>
      </header>

      {/* Summary Card */}
      <div className="p-4 pb-0 shrink-0">
        <div className="bg-red-600 rounded-2xl p-6 text-white shadow-lg shadow-red-600/30 flex justify-between items-center">
          <div>
            <p className="text-[10px] font-black uppercase opacity-80 tracking-widest mb-1">Total Saídas</p>
            <h3 className="text-3xl font-black tracking-tight">{formatCurrency(totalExpenses)}</h3>
          </div>
          <div className="bg-white/20 p-3 rounded-full">
            <DollarSign size={24} />
          </div>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-24">
        {expenses.length > 0 ? (
          expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(e => (
            <div key={e.id} className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-900 dark:text-white text-sm">{e.description}</p>
                <p className="text-[10px] text-gray-400 font-mono mt-0.5">{new Date(e.date).toLocaleDateString()} às {new Date(e.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <span className="font-black text-red-600 text-lg">{formatCurrency(e.amount)}</span>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-10 opacity-50">
            <TrendingDown size={48} className="text-gray-300 mb-2" />
            <p className="text-sm font-bold text-gray-400">Nenhuma despesa registrada.</p>
          </div>
        )}
      </div>

      {/* FAB */}
      <div className="absolute bottom-6 right-6 z-30">
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-red-600 text-white w-14 h-14 rounded-full shadow-xl shadow-red-600/40 flex items-center justify-center active:scale-90 transition-transform"
        >
          <Plus size={28} />
        </button>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 sm:p-0">
          <div className="bg-white dark:bg-gray-900 w-full max-w-sm rounded-2xl shadow-2xl animate-in slide-in-from-bottom-10 overflow-hidden">
            <header className="px-6 py-4 flex justify-between items-center border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-black uppercase text-gray-900 dark:text-white">Nova Despesa</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400"><Trash2 className="rotate-45" size={24} /></button>
            </header>
            <form onSubmit={handleAddExpense} className="p-6 space-y-6">
              <div>
                <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400 mb-2 block">Descrição</label>
                <input required type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Ex: Aluguel, Luz..."
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 focus:ring-1 focus:ring-red-600 outline-none text-gray-900 dark:text-white font-bold text-sm" />
              </div>
              <CurrencyInput label="Valor (R$)" value={amount} onChange={setAmount} />

              <button type="submit" className="w-full bg-red-600 text-white font-black py-4 rounded-xl shadow-lg shadow-red-600/20 uppercase tracking-widest text-xs flex justify-center items-center gap-2">
                <Plus size={16} /> Lançar
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Expenses;
