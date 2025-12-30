
import React, { useState, useMemo, useEffect } from 'react';
import { Search, Plus, Trash2, ShoppingCart, Wrench, Save, CheckCircle, Bike, User, History as HistoryIcon, X, ClipboardList, CreditCard, ChevronDown } from 'lucide-react';
import { api } from '../services/api';
import { InventoryItem, MaintenanceService, SaleItem, Customer, ServiceCatalogItem } from '../types';
import CurrencyInput from '../components/CurrencyInput';

interface MaintenanceProps {
  user: { name: string; role: string };
  showNotification: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const Maintenance: React.FC<MaintenanceProps> = ({ user, showNotification }) => {
  const [formData, setFormData] = useState({
    customerName: '', bikeModel: '', bikeYear: '', bikePlate: '', defects: '', serviceDescription: '', serviceValue: 0
  });
  const [partsCart, setPartsCart] = useState<SaleItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Credito' | 'Debito' | 'Pix' | 'Dinheiro'>('Pix');
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  // Customer Search Logic
  const [allCustomers, setAllCustomers] = useState<Customer[]>([]);
  const [customerQuery, setCustomerQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showCustomerResults, setShowCustomerResults] = useState(false);

  // Inventory & Service Catalog Logic
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [catalog, setCatalog] = useState<ServiceCatalogItem[]>([]);

  // Load Initial Data
  const loadData = async () => {
    try {
      const [invData, custData, catData] = await Promise.all([
        api.getInventory(),
        api.getCustomers(),
        api.getServiceCatalog()
      ]);
      setInventory(invData);
      setAllCustomers(custData);
      setCatalog(catData);
    } catch (error) {
      console.error("Failed to load data for maintenance", error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredCustomers = useMemo(() => {
    if (!customerQuery) return [];
    return allCustomers.filter(c =>
      c.name.toLowerCase().includes(customerQuery.toLowerCase()) ||
      c.phone.includes(customerQuery)
    );
  }, [allCustomers, customerQuery]);

  const selectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setFormData(prev => ({ ...prev, customerName: customer.name }));
    setCustomerQuery('');
    setShowCustomerResults(false);
  };

  const selectCustomerBike = (bike: { model: string, plate: string, year?: string }) => {
    setFormData(prev => ({
      ...prev,
      bikeModel: bike.model,
      bikePlate: bike.plate,
      bikeYear: bike.year || ''
    }));
  };

  const clearCustomer = () => {
    setSelectedCustomer(null);
    setFormData(prev => ({ ...prev, customerName: '' }));
    setCustomerQuery('');
  };

  const handleCustomerInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomerQuery(val);
    setFormData(prev => ({ ...prev, customerName: val }));
    setShowCustomerResults(true);
    setSelectedCustomer(null);
  };

  const filteredInventory = useMemo(() => {
    return inventory.filter(i =>
      (i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        i.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (i.compatibleModels && i.compatibleModels.some(m => m.toLowerCase().includes(searchTerm.toLowerCase())))) &&
      i.currentStock > 0
    );
  }, [inventory, searchTerm]);

  const totalPartsValue = partsCart.reduce((sum, c) => sum + (c.priceAtSale * c.quantity), 0);
  const totalValue = formData.serviceValue + totalPartsValue;

  const handleAddPart = (item: InventoryItem) => {
    const existing = partsCart.find(p => p.itemId === item.id);
    if (existing) {
      if (existing.quantity >= item.currentStock) return showNotification('Estoque insuficiente para este item', 'error');
      setPartsCart(partsCart.map(p => p.itemId === item.id ? { ...p, quantity: p.quantity + 1 } : p));
    } else {
      setPartsCart([...partsCart, { itemId: item.id, quantity: 1, priceAtSale: item.sellPrice }]);
    }
  };

  const handleUpdatePartQty = (itemId: string, qty: number) => {
    const item = inventory.find(i => i.id === itemId);
    if (!item) return;
    const finalQty = Math.max(1, Math.min(qty, item.currentStock));
    setPartsCart(partsCart.map(p => p.itemId === itemId ? { ...p, quantity: finalQty } : p));
  };

  const handleRemovePart = (itemId: string) => {
    setPartsCart(partsCart.filter(p => p.itemId !== itemId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName || !formData.bikeModel) return showNotification('Por favor, preencha o nome do cliente e o modelo da moto.', 'warning');

    const newService = {
      ...formData,
      partsUsed: partsCart, // Backend handles stock deduction
      totalValue,
      type: 'service',
      mechanic: user.name,
      status: 'Concluído',
      paymentMethod
    };

    try {
      await api.createMaintenanceService(newService);
      showNotification('Ordem de Serviço finalizada com sucesso!', 'success');
      setFormData({ customerName: '', bikeModel: '', bikeYear: '', bikePlate: '', defects: '', serviceDescription: '', serviceValue: 0 });
      setPartsCart([]);
      setSelectedCustomer(null);
      loadData(); // Reload inventory
    } catch (error) {
      console.error(error);
      showNotification('Erro ao salvar serviço.', 'error');
    }
  };

  // Vehicle History
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [vehicleHistory, setVehicleHistory] = useState<MaintenanceService[]>([]);

  // NOTE: In a real app we would probably fetch history from API based on plate
  // For now, we will just use local filtering if we had the full list, but better to skip or implement specific API
  // Since we replaced storage.getServices(), this part needs backend support or be removed/adapted.
  // For this step, I will temporarily disable the history fetching here or try to fetch from API if endpoint existed.
  // Assuming no specific 'getServicesByPlate' yet, we skip auto-load of history for now or implement later.

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // Service Catalog Logic
  const [catalogQuery, setCatalogQuery] = useState('');
  const [showCatalogResults, setShowCatalogResults] = useState(false);

  const filteredCatalog = useMemo(() => {
    let matches = catalog;

    // Filter by query
    if (catalogQuery) {
      matches = matches.filter(item =>
        item.name.toLowerCase().includes(catalogQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(catalogQuery.toLowerCase())
      );
    }

    // Sort/Prioritize by bike model compatibility
    if (formData.bikeModel) {
      const model = formData.bikeModel.toLowerCase();
      matches = [...matches].sort((a, b) => {
        const aMatch = a.compatibleModels.some(m => model.includes(m.toLowerCase()));
        const bMatch = b.compatibleModels.some(m => model.includes(m.toLowerCase()));
        if (aMatch && !bMatch) return -1;
        if (!aMatch && bMatch) return 1;
        return 0;
      });

      if (!catalogQuery) {
        matches = matches.filter(item =>
          item.compatibleModels.length === 0 ||
          item.compatibleModels.some(m => model.includes(m.toLowerCase()))
        );
      }
    }

    return matches.slice(0, 10);
  }, [catalog, catalogQuery, formData.bikeModel]);

  const selectCatalogItem = (item: ServiceCatalogItem) => {
    let fullDescription = item.name;
    if (item.category) {
      fullDescription += ` - ${item.category}`;
    }
    if (item.years) {
      fullDescription += ` ${item.years}`;
    }
    if (item.compatibleModels && item.compatibleModels.length > 0) {
      fullDescription += ` (${item.compatibleModels.join(', ')})`;
    }

    setFormData(prev => ({
      ...prev,
      serviceDescription: fullDescription,
      serviceValue: item.price
    }));
    setShowCatalogResults(false);
    setCatalogQuery('');
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-black overflow-hidden relative">
      <header className="px-6 py-4 shrink-0 flex items-center justify-between border-b border-gray-100 dark:border-gray-800">
        <h2 className="text-xl font-black uppercase tracking-tighter flex items-center gap-3 text-gray-900 dark:text-white transition-colors">
          <div className="bg-red-600 p-1.5 rounded-lg">
            <ClipboardList className="text-white w-4 h-4" />
          </div>
          Nova O.S.
        </h2>
        <div className="text-xs font-black text-gray-500 uppercase tracking-widest">
          {formatCurrency(totalValue)}
        </div>
      </header>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 pb-24 space-y-6">

        {/* Section 1: Customer & Bike */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Bike className="text-red-600" size={16} />
            <h3 className="text-xs font-black uppercase text-gray-500 tracking-widest">Veículo & Cliente</h3>
          </div>

          <div className="space-y-3">
            {/* Customer Input */}
            <div>
              <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">Cliente</label>
              {selectedCustomer ? (
                <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700" onClick={clearCustomer}>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white text-sm">{selectedCustomer.name}</p>
                    <p className="text-[10px] text-gray-500">{selectedCustomer.phone}</p>
                  </div>
                  <X size={16} className="text-gray-400" />
                </div>
              ) : (
                <div className="relative">
                  <input
                    type="text"
                    value={customerQuery}
                    onChange={handleCustomerInput}
                    placeholder="Buscar cliente..."
                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 text-sm font-bold outline-none focus:ring-1 focus:ring-red-600 text-gray-900 dark:text-white"
                  />
                  {showCustomerResults && customerQuery && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl max-h-40 overflow-y-auto z-50">
                      {filteredCustomers.map(c => (
                        <div key={c.id} onClick={() => selectCustomer(c)} className="p-3 border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800">
                          <p className="text-xs font-bold text-gray-900 dark:text-white">{c.name}</p>
                        </div>
                      ))}
                      {filteredCustomers.length === 0 && <div className="p-3 text-[10px] text-gray-500 italic">Usar: "{customerQuery}"</div>}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bike Selection - Only if customer selected and has bikes */}
            {selectedCustomer && selectedCustomer.bikes && selectedCustomer.bikes.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {selectedCustomer.bikes.map((bike, i) => (
                  <button type="button" key={i} onClick={() => selectCustomerBike(bike)} className={`shrink-0 px-3 py-2 rounded-lg border text-xs font-bold whitespace-nowrap ${formData.bikePlate === bike.plate ? 'bg-red-600 text-white border-red-600' : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700'}`}>
                    {bike.model}
                  </button>
                ))}
              </div>
            )}

            {/* Manual Bike Inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">Modelo</label>
                <input type="text" value={formData.bikeModel} onChange={e => setFormData({ ...formData, bikeModel: e.target.value })} className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 text-sm font-bold outline-none focus:ring-1 focus:ring-red-600 text-gray-900 dark:text-white" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">Placa</label>
                <input type="text" value={formData.bikePlate} onChange={e => setFormData({ ...formData, bikePlate: e.target.value })} className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 text-sm font-bold outline-none focus:ring-1 focus:ring-red-600 text-gray-900 dark:text-white uppercase" />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Service Details */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Wrench className="text-red-600" size={16} />
            <h3 className="text-xs font-black uppercase text-gray-500 tracking-widest">Serviço</h3>
          </div>

          <div className="space-y-3">
            <div className="relative">
              <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">Buscar Tabela</label>
              <Search className="absolute right-3 top-8 text-gray-400" size={14} />
              <input type="text" value={catalogQuery} onChange={e => { setCatalogQuery(e.target.value); setShowCatalogResults(true) }} onFocus={() => setShowCatalogResults(true)} placeholder="Ex: Troca de óleo..." className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 text-sm font-medium outline-none focus:ring-1 focus:ring-red-600 text-gray-900 dark:text-white" />
              {showCatalogResults && catalogQuery && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl max-h-40 overflow-y-auto z-40">
                  {filteredCatalog.map(item => (
                    <div key={item.id} onClick={() => selectCatalogItem(item)} className="p-3 border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800 flex justify-between">
                      <span className="text-xs font-medium text-gray-900 dark:text-white">{item.name}</span>
                      <span className="text-xs font-bold text-red-600">{formatCurrency(item.price)}</span>
                    </div>
                  ))}
                  {filteredCatalog.length === 0 && <div className="p-3 text-[10px] text-gray-500 italic">Nada encontrado.</div>}
                </div>
              )}
              {showCatalogResults && <div className="fixed inset-0 z-10" onClick={() => setShowCatalogResults(false)}></div>}
            </div>

            <div>
              <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">Descrição do Serviço</label>
              <textarea rows={2} value={formData.serviceDescription} onChange={e => setFormData({ ...formData, serviceDescription: e.target.value })} className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 text-sm font-medium outline-none focus:ring-1 focus:ring-red-600 resize-none text-gray-900 dark:text-white" />
            </div>

            <CurrencyInput label="Valor Mão de Obra" value={formData.serviceValue} onChange={val => setFormData({ ...formData, serviceValue: val })} />
          </div>
        </div>

        {/* Section 3: Parts Used */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <ShoppingCart className="text-red-600" size={16} />
              <h3 className="text-xs font-black uppercase text-gray-500 tracking-widest">Peças</h3>
            </div>
            {partsCart.length > 0 && <span className="text-[10px] font-black text-red-600 bg-red-100 dark:bg-red-900/20 px-2 py-0.5 rounded-full">{formatCurrency(totalPartsValue)}</span>}
          </div>

          <div className="space-y-3">
            <div className="relative">
              <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Adicionar peça + " className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 pl-3 pr-10 text-sm font-medium outline-none focus:ring-1 focus:ring-red-600 text-gray-900 dark:text-white" />
              <Plus className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            </div>

            {/* Horizontal Search Results for Parts */}
            {searchTerm && (
              <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                {filteredInventory.slice(0, 10).map(item => (
                  <div key={item.id} onClick={() => handleAddPart(item)} className="shrink-0 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-2 rounded-lg w-32 flex flex-col gap-1 active:scale-95 transition-transform">
                    <p className="text-[10px] font-bold truncate text-gray-900 dark:text-white">{item.name}</p>
                    <div className='flex justify-between items-center'>
                      <p className="text-[9px] text-gray-500">{item.brand}</p>
                      <p className="text-[9px] font-bold text-red-600">{formatCurrency(item.sellPrice)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Selected Parts List */}
            <div className="space-y-2">
              {partsCart.map(c => {
                const item = inventory.find(i => i.id === c.itemId);
                return (
                  <div key={c.itemId} className="flex justify-between items-center bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg border border-gray-100 dark:border-gray-700">
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="text-xs font-bold truncate text-gray-900 dark:text-white">{item?.name}</p>
                      <p className="text-[10px] text-red-600">{formatCurrency(c.priceAtSale)} x {c.quantity}</p>
                    </div>
                    <button type="button" onClick={() => handleRemovePart(c.itemId)} className="text-gray-400 p-1"><Trash2 size={14} /></button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Section 4: Defects */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm space-y-2">
          <h3 className="text-xs font-black uppercase text-gray-500 tracking-widest mb-1">Problemas Relatados</h3>
          <textarea rows={2} value={formData.defects} onChange={e => setFormData({ ...formData, defects: e.target.value })} className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 text-sm font-medium outline-none focus:ring-1 focus:ring-red-600 resize-none text-gray-900 dark:text-white" />
        </div>

      </form>

      {/* Bottom Action Sheet */}
      <div className="absolute bottom-0 left-0 w-full bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 shadow-[0_-5px_20px_rgba(0,0,0,0.1)] z-30 p-4 space-y-3">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <button type="button" onClick={() => setIsPaymentOpen(!isPaymentOpen)} className="w-full bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-bold text-sm py-3.5 rounded-xl flex justify-between items-center px-4">
              <span>{paymentMethod}</span>
              <ChevronDown size={14} />
            </button>
            {isPaymentOpen && (
              <div className="absolute bottom-full left-0 w-full mb-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-50 overflow-hidden">
                {['Pix', 'Dinheiro', 'Credito', 'Debito'].map(m => (
                  <button key={m} type="button" onClick={() => { setPaymentMethod(m as any); setIsPaymentOpen(false) }} className="w-full text-left p-3 text-sm font-bold border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-900 dark:text-white">
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={handleSubmit} className="flex-[2] bg-red-600 text-white font-black text-sm py-3.5 rounded-xl shadow-lg shadow-red-600/30 flex justify-center items-center gap-2 active:scale-95 transition-transform">
            FINALIZAR O.S. <CheckCircle size={16} />
          </button>
        </div>
      </div>

    </div>
  );
};

export default Maintenance;
