
import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, Trash2, ArrowUpDown, PackageSearch, Eye, EyeOff, X, TrendingUp } from 'lucide-react';
import { api } from '../services/api';
import { InventoryItem } from '../types';

interface InventoryManagerProps {
  showNotification: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const InventoryManager: React.FC<InventoryManagerProps> = ({ showNotification }) => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [showStats, setShowStats] = useState(false);

  const [sales, setSales] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);

  const loadData = async () => {
    try {
      const [invData, salesData, servicesData] = await Promise.all([
        api.getInventory(),
        api.getSales(),
        api.getMaintenanceServices()
      ]);
      setInventory(invData);
      setSales(salesData);
      setServices(servicesData);
    } catch (error) {
      console.error("Failed to load inventory data", error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredInventory = useMemo(() => {
    return inventory.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.compatibleModels && item.compatibleModels.some(m => m.toLowerCase().includes(searchTerm.toLowerCase())))
    );
  }, [inventory, searchTerm]);

  const stats = useMemo(() => {
    const totalInvestedCurrent = inventory.reduce((sum, item) => sum + (item.buyPrice * item.currentStock), 0);

    // Investido no Mês: Soma do Custo Original dos itens adicionados este mês
    const monthlyItems = inventory.filter(item => item.dateAdded && item.dateAdded.startsWith(selectedMonth));

    // Precisamos estimar o estoque inicial somando o atual com o que já foi vendido/usado
    const totalInvestedMonth = monthlyItems.reduce((sum, item) => {
      // Vendas
      const soldQty = sales.reduce((acc, sale) => {
        const saleItem = sale.items.find((i: any) => i.itemId === item.id);
        return acc + (saleItem ? saleItem.quantity : 0);
      }, 0);

      // Manutenções
      const usedQty = services.reduce((acc, service) => {
        const part = service.partsUsed.find((p: any) => p.itemId === item.id);
        return acc + (part ? part.quantity : 0);
      }, 0);

      const estimatedInitialStock = item.currentStock + soldQty + usedQty;
      return sum + (item.buyPrice * estimatedInitialStock);
    }, 0);

    return { totalInvestedCurrent, totalInvestedMonth };
  }, [inventory, sales, services, selectedMonth]);

  const handleDelete = async (id: string) => {
    if (confirm('Deseja realmente excluir este item?')) {
      try {
        await api.deleteInventoryItem(id);
        showNotification('Item excluído com sucesso', 'success');
        loadData();
      } catch (error) {
        console.error(error);
        showNotification('Erro ao excluir item', 'error');
      }
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  return (
    <div className="p-6 space-y-8 relative">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold uppercase tracking-tight text-gray-900 dark:text-white">Estoque Atual</h2>
          <p className="text-gray-500 dark:text-gray-400">Gerenciamento de peças e insumos</p>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => setShowStats(!showStats)}
            className="bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 rounded-xl flex items-center justify-center transition-colors hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400"
            title={showStats ? "Ocultar Valores" : "Mostrar Valores"}
          >
            {showStats ? <Eye size={20} /> : <EyeOff size={20} />}
          </button>

          <div className="bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 rounded-xl flex items-center gap-4 transition-colors">
            <div className="text-sm">
              <p className="text-gray-500 font-bold uppercase text-[10px]">Filtrar Mês</p>
              <input
                type="month"
                value={selectedMonth}
                onChange={e => setSelectedMonth(e.target.value)}
                className="bg-transparent text-gray-900 dark:text-white outline-none font-medium"
              />
            </div>
            <Filter size={18} className="text-red-600" />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-white p-4 rounded-2xl shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-2 opacity-5 group-hover:scale-110 transition-transform text-black">
            <ArrowUpDown size={40} />
          </div>
          <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Investido no Mês</p>
          <p className="text-xl font-black text-black truncate">
            {showStats ? formatCurrency(stats.totalInvestedMonth) : 'R$ ••••••'}
          </p>
        </div>

        <div className="bg-red-600 p-4 rounded-2xl shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:scale-110 transition-transform text-white">
            <PackageSearch size={40} />
          </div>
          <p className="text-red-100 text-[10px] font-bold uppercase tracking-widest mb-1">Total em Estoque</p>
          <p className="text-xl font-black text-white truncate">
            {showStats ? formatCurrency(stats.totalInvestedCurrent) : 'R$ ••••••'}
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-xl dark:shadow-2xl transition-colors">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-black/40 transition-colors">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Buscar no inventário..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-lg py-3 pl-10 focus:ring-2 focus:ring-red-600 outline-none transition-colors"
            />
          </div>
        </div>

        <div className="space-y-4 pb-20">
          {filteredInventory.length === 0 ? (
            <div className="text-center py-12 text-gray-500 text-sm italic border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
              Nenhum item encontrado.
            </div>
          ) : (
            filteredInventory.map(item => (
              <div key={item.id} className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col gap-3 relative overflow-hidden transition-colors">
                <div className={`absolute top-0 left-0 w-1 h-full ${item.currentStock <= item.criticalStock ? 'bg-red-500' : 'bg-green-500'}`} />

                <div className="flex justify-between items-start pl-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] uppercase font-black text-gray-400 tracking-wider bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                        {item.brand}
                      </span>
                      {item.model && (
                        <span className="text-[10px] uppercase font-bold text-gray-400">
                          {item.model}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight pr-8">{item.name}</h3>
                  </div>
                  <button
                    onClick={() => setSelectedItem(item)}
                    className="bg-gray-50 dark:bg-gray-800 p-2 rounded-xl text-gray-500 hover:text-blue-600 transition-colors"
                  >
                    <Eye size={20} />
                  </button>
                </div>

                <div className="pl-2 flex justify-between items-end border-t border-gray-100 dark:border-gray-800 pt-3 mt-1">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-400 block mb-0.5">Estoque</span>
                    <span className={`text-sm font-black ${item.currentStock <= item.criticalStock ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>
                      {item.currentStock} <span className="text-[10px] text-gray-400 font-normal">/ {item.criticalStock} (min)</span>
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-gray-400 block mb-0.5">Valor Venda</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xl font-black text-red-600 tracking-tight">{formatCurrency(item.sellPrice)}</span>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-gray-300 hover:text-red-500 transition-colors -mb-1"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Item Details Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-0 md:p-4">
          <div className="bg-white dark:bg-gray-900 md:rounded-2xl shadow-2xl w-full max-w-2xl h-full md:h-auto border-0 md:border border-gray-200 dark:border-gray-800 flex flex-col animate-in fade-in zoom-in duration-200 transition-colors">

            {/* Header - Fixed */}
            <div className="flex items-center justify-between p-4 md:p-6 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 shrink-0 transition-colors">
              <h3 className="text-xl font-bold flex items-center gap-2 text-gray-900 dark:text-white">
                <PackageSearch className="text-red-600" />
                Detalhes
              </h3>
              <button
                onClick={() => setSelectedItem(null)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-800 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content - Scrollable */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1 block">Nome do Produto</label>
                  <p className="text-lg font-medium text-gray-900 dark:text-white leading-tight break-words">{selectedItem.name}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1 block">Marca</label>
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{selectedItem.brand}</p>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1 block">Modelo</label>
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{selectedItem.model || '-'}</p>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1 block">Fornecedor</label>
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{selectedItem.supplier}</p>
                </div>
              </div>

              <div className="bg-gray-100 dark:bg-gray-950/50 p-4 rounded-xl border border-gray-200 dark:border-gray-800 transition-colors space-y-4">
                <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-800 pb-3">
                  <div>
                    <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1 block">Custo</label>
                    <p className="text-lg font-mono text-gray-700 dark:text-gray-300">{formatCurrency(selectedItem.buyPrice)}</p>
                  </div>
                  <div className="text-right">
                    <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1 block">Venda</label>
                    <p className="text-2xl font-mono font-black text-red-600">{formatCurrency(selectedItem.sellPrice)}</p>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1 block">Margem de Lucro</label>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="text-green-500" size={18} />
                    <div className="flex items-baseline gap-2">
                      <p className="text-lg font-black text-green-600 dark:text-green-500">
                        {selectedItem.sellPrice > 0
                          ? `${(((selectedItem.sellPrice - selectedItem.buyPrice) / selectedItem.sellPrice) * 100).toFixed(0)}%`
                          : '0%'}
                      </p>
                      <p className="text-xs text-gray-400 font-bold">(R$ {(selectedItem.sellPrice - selectedItem.buyPrice).toFixed(2)})</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-100 dark:bg-gray-800/20 p-3 rounded-xl border border-gray-200 dark:border-gray-800 transition-colors text-center">
                  <label className="text-[9px] uppercase tracking-widest text-gray-500 font-bold mb-1 block">Estoque Atual</label>
                  <p className={`text-2xl font-bold ${selectedItem.currentStock <= selectedItem.criticalStock ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>
                    {selectedItem.currentStock}
                  </p>
                </div>
                <div className="bg-gray-100 dark:bg-gray-800/20 p-3 rounded-xl border border-gray-200 dark:border-gray-800 transition-colors text-center">
                  <label className="text-[9px] uppercase tracking-widest text-gray-500 font-bold mb-1 block">Estoque Crítico</label>
                  <p className="text-2xl font-bold text-gray-500 dark:text-gray-400">
                    {selectedItem.criticalStock}
                  </p>
                </div>
              </div>

              <div className="pb-4">
                <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-3 block">Motos Compatíveis</label>
                <div className="flex flex-wrap gap-2">
                  {selectedItem.compatibleModels && selectedItem.compatibleModels.length > 0 ? (
                    selectedItem.compatibleModels.map((model, idx) => (
                      <span key={idx} className="bg-red-600/20 text-red-500 border border-red-600/30 px-3 py-1.5 rounded-lg text-xs font-bold">
                        {model}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-600 text-sm italic">Nenhuma compatibilidade registrada.</span>
                  )}
                </div>
              </div>
            </div>

            {/* Footer - Fixed Button */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
              <button
                onClick={() => setSelectedItem(null)}
                className="w-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white font-bold py-3 rounded-xl transition-all"
              >
                Fechar Detalhes
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManager;
