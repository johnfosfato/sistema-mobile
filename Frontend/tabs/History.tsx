
import React, { useState, useMemo, useEffect } from 'react';
import { ShoppingCart, Wrench, Calendar, User, Search, Eye, X, FileText, Bike } from 'lucide-react';
import { api } from '../services/api';
import { Sale, MaintenanceService, InventoryItem } from '../types';

const History: React.FC = () => {
  const [view, setView] = useState<'sales' | 'services'>('sales');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedItem, setSelectedItem] = useState<Sale | MaintenanceService | null>(null);

  const [sales, setSales] = useState<Sale[]>([]);
  const [services, setServices] = useState<MaintenanceService[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [salesData, servicesData, inventoryData] = await Promise.all([
          api.getSales(),
          api.getMaintenanceServices(),
          api.getInventory()
        ]);
        setSales(salesData);
        setServices(servicesData);
        setInventory(inventoryData);
      } catch (error) {
        console.error("Error fetching history:", error);
      }
    };
    fetchData();
  }, []);

  const filteredData = useMemo(() => {
    const data = view === 'sales' ? sales : services;
    return data.filter((item: any) => {
      const matchesSearch = item.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.mechanic && item.mechanic.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.bikePlate && item.bikePlate.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesDate = dateFilter ? item.date.startsWith(dateFilter) : true;

      return matchesSearch && matchesDate;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [view, sales, services, searchTerm, dateFilter]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-black overflow-hidden relative">
      <header className="px-6 py-4 shrink-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 z-10 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-black uppercase tracking-tighter text-gray-900 dark:text-white">
            Histórico
          </h2>
        </div>

        {/* View Switcher */}
        <div className="flex bg-gray-100 dark:bg-black p-1 rounded-xl">
          <button onClick={() => setView('sales')} className={`flex-1 py-2 rounded-lg text-xs font-black uppercase transition-all ${view === 'sales' ? 'bg-white dark:bg-gray-800 text-red-600 shadow-sm' : 'text-gray-400'}`}>
            Vendas
          </button>
          <button onClick={() => setView('services')} className={`flex-1 py-2 rounded-lg text-xs font-black uppercase transition-all ${view === 'services' ? 'bg-white dark:bg-gray-800 text-red-600 shadow-sm' : 'text-gray-400'}`}>
            Serviços
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder={`Buscar ${view === 'services' ? 'cliente, placa...' : 'cliente...'}`}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-gray-100 dark:bg-black text-gray-900 dark:text-white rounded-xl pl-10 pr-4 py-2 text-sm font-medium outline-none focus:ring-1 focus:ring-red-600 transition-all border border-transparent dark:border-gray-800"
          />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredData.map((item: any) => (
          <div key={item.id} onClick={() => setSelectedItem(item)} className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm active:scale-[0.99] transition-transform">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white text-sm">{item.customerName}</h4>
                <p className="text-[10px] text-gray-400 font-mono mt-0.5">{new Date(item.date).toLocaleDateString()} • {(item as any).paymentMethod || '?'}</p>
              </div>
              <span className={`font-black text-base ${view === 'services' ? 'text-red-500' : 'text-emerald-500'}`}>
                {formatCurrency(view === 'sales' ? item.totalAmount : item.totalValue)}
              </span>
            </div>

            {view === 'services' && item.bikeModel && (
              <div className="inline-flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase">
                <Bike size={10} /> {item.bikeModel} {item.bikePlate ? `• ${item.bikePlate}` : ''}
              </div>
            )}

            {view === 'sales' && (item as any).items && (
              <p className="text-[10px] text-gray-400 mt-2 truncate">
                Items: {(item as any).items.length}
              </p>
            )}
            {view === 'services' && (item as any).serviceDescription && (
              <p className="text-[10px] text-gray-400 mt-2 line-clamp-1 italic">
                "{(item as any).serviceDescription}"
              </p>
            )}
          </div>
        ))}

        {filteredData.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 opacity-50 space-y-4">
            <Search size={48} className="text-gray-300" />
            <p className="text-sm font-bold text-gray-400">Nenhum registro encontrado.</p>
          </div>
        )}
      </div>

      {/* Full Screen Details Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-white dark:bg-black flex flex-col animate-in slide-in-from-right">
          <header className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-white dark:bg-black shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => setSelectedItem(null)} className="p-2 -ml-2 text-gray-500"><X size={24} /></button>
              <div>
                <h3 className="text-lg font-black uppercase text-gray-900 dark:text-white leading-none">Detalhes</h3>
                <p className="text-[10px] text-gray-400 font-mono">{selectedItem.id.substring(0, 8)}...</p>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Header Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Cliente</label>
                <p className="font-bold text-gray-900 dark:text-white text-lg leading-tight">{selectedItem.customerName}</p>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Data</label>
                <p className="font-bold text-gray-900 dark:text-white font-mono text-sm">{new Date(selectedItem.date).toLocaleDateString()}</p>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Vendedor</label>
                <div className="flex items-center gap-1.5 font-bold text-gray-900 dark:text-white text-sm">
                  <User size={14} className="text-red-500" />
                  <span>{(selectedItem as any).mechanic || 'Sistema'}</span>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Total</label>
                <p className="font-black text-xl text-red-600 dark:text-red-500">
                  {formatCurrency('totalAmount' in selectedItem ? selectedItem.totalAmount : selectedItem.totalValue)}
                </p>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Pagamento</label>
                <span className="inline-block bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-xs font-bold text-gray-600 dark:text-gray-300">
                  {(selectedItem as any).paymentMethod || 'N/A'}
                </span>
              </div>
            </div>

            {/* Bike Info for Services */}
            {'bikeModel' in selectedItem && (
              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-3 flex items-center gap-2"><Bike size={12} /> Veículo</label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-gray-500 block">Modelo</span>
                    <span className="font-bold text-gray-900 dark:text-white text-sm">{(selectedItem as any).bikeModel}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block">Placa</span>
                    <span className="font-bold text-gray-900 dark:text-white text-sm uppercase">{(selectedItem as any).bikePlate}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Service Desc */}
            {'serviceDescription' in selectedItem && (
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Descrição do Serviço</label>
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-900/20 rounded-xl text-sm italic text-gray-700 dark:text-gray-300">
                  "{(selectedItem as any).serviceDescription}"
                </div>
              </div>
            )}

            {/* Items List */}
            {/* Combining items from Sales and partsUsed from Services */}
            {(() => {
              const itemsList = 'items' in selectedItem ? (selectedItem as any).items : ('partsUsed' in selectedItem ? (selectedItem as any).partsUsed : []);
              if (itemsList && itemsList.length > 0) {
                return (
                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Itens / Peças</label>
                    <div className="space-y-2">
                      {itemsList.map((p: any, i: number) => {
                        const item = inventory.find(inv => inv.id === p.itemId);
                        return (
                          <div key={i} className="flex justify-between items-center p-3 border border-gray-100 dark:border-gray-800 rounded-xl">
                            <div>
                              <p className="text-xs font-bold text-gray-900 dark:text-white">{item?.name || 'Item'}</p>
                              <p className="text-[10px] text-gray-500">{p.quantity} x {formatCurrency(p.priceAtSale)}</p>
                            </div>
                            <p className="text-sm font-bold text-gray-900 dark:text-white">{formatCurrency(p.quantity * p.priceAtSale)}</p>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              }
              return null;
            })()}

          </div>

          <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-black shrink-0">
            <button className="w-full bg-gray-900 dark:bg-white text-white dark:text-black py-4 rounded-xl font-black text-sm uppercase tracking-widest flex justify-center items-center gap-2">
              <FileText size={18} /> Imprimir Comprovante
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default History;
