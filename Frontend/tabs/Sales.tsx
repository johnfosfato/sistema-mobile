
import React, { useState, useMemo, useEffect } from 'react';
import { ShoppingBag, Search, Plus, Minus, Trash2, CheckCircle, Tag, ChevronDown, User, CreditCard, Package, X } from 'lucide-react';
import { api } from '../services/api';
import { InventoryItem, Sale, SaleItem, Customer } from '../types';
import CurrencyInput from '../components/CurrencyInput';

interface SalesProps {
  user: { name: string; role: string };
  showNotification: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const Sales: React.FC<SalesProps> = ({ user, showNotification }) => {
  const [customerName, setCustomerName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<Sale['paymentMethod']>('Pix');
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  // Local state for quantity inputs of items in the list
  const [quantities, setQuantities] = useState<{ [id: string]: number }>({});

  // Discount states
  const [discountBRL, setDiscountBRL] = useState(0);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [showDiscountType, setShowDiscountType] = useState<'none' | 'brl' | 'percent'>('none');

  // Customer Logic
  const [allCustomers, setAllCustomers] = useState<Customer[]>([]);
  const [customerQuery, setCustomerQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showCustomerResults, setShowCustomerResults] = useState(false);

  // Inventory Logic
  const [inventory, setInventory] = useState<InventoryItem[]>([]);

  // Load Data
  const loadData = async () => {
    try {
      const [invData, custData] = await Promise.all([
        api.getInventory(),
        api.getCustomers()
      ]);
      setInventory(invData);
      setAllCustomers(custData);
    } catch (error) {
      console.error("Failed to load data for sales", error);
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
    setCustomerName(customer.name);
    setCustomerQuery('');
    setShowCustomerResults(false);
  };

  const clearCustomer = () => {
    setSelectedCustomer(null);
    setCustomerName('');
    setCustomerQuery('');
  };

  const handleCustomerInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomerQuery(val);
    setCustomerName(val);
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

  const handleQtyChange = (id: string, value: string) => {
    const num = parseInt(value) || 0;
    setQuantities(prev => ({ ...prev, [id]: num }));
  };

  const addToCartWithQty = (item: InventoryItem) => {
    const qtyToAdd = quantities[item.id] || 1;
    if (qtyToAdd <= 0) return alert('Selecione uma quantidade válida.');

    const existing = cart.find(c => c.itemId === item.id);
    const currentCartQty = existing ? existing.quantity : 0;

    if (currentCartQty + qtyToAdd > item.currentStock) {
      return alert(`Estoque insuficiente. Disponível: ${item.currentStock}`);
    }

    if (existing) {
      setCart(cart.map(c => c.itemId === item.id ? { ...c, quantity: c.quantity + qtyToAdd } : c));
    } else {
      setCart([...cart, { itemId: item.id, quantity: qtyToAdd, priceAtSale: item.sellPrice }]);
    }

    // Reset local qty input
    setQuantities(prev => ({ ...prev, [item.id]: 1 }));
  };

  const updateQuantity = (itemId: string, delta: number) => {
    const item = inventory.find(i => i.id === itemId);
    if (!item) return;
    setCart(cart.map(c => {
      if (c.itemId === itemId) {
        const newQty = Math.max(1, c.quantity + delta);
        return newQty > item.currentStock ? c : { ...c, quantity: newQty };
      }
      return c;
    }));
  };

  const subtotal = useMemo(() => cart.reduce((sum, c) => sum + (c.priceAtSale * c.quantity), 0), [cart]);

  const finalTotal = useMemo(() => {
    let val = subtotal;
    val -= discountBRL;
    val -= (val * (discountPercent / 100));
    return Math.max(0, val);
  }, [subtotal, discountBRL, discountPercent]);

  const handleCheckout = async () => {
    if (!customerName || cart.length === 0) return showNotification('Por favor, informe o cliente e adicione itens.', 'warning');

    const newSale = {
      customerName: selectedCustomer ? selectedCustomer.name : customerName,
      totalAmount: finalTotal,
      paymentMethod,
      type: 'product',
      mechanic: user.name,
      items: cart // Backend expects items array with itemId, quantity, priceAtSale
    };

    try {
      await api.createSale(newSale);
      showNotification('Venda Finalizada com sucesso!', 'success');

      // Reset form
      setCart([]);
      setCustomerName('');
      setSelectedCustomer(null);
      setCustomerQuery('');
      setDiscountBRL(0);
      setDiscountPercent(0);
      setShowDiscountType('none');
      setQuantities({});

      // Reload inventory
      loadData();
    } catch (error) {
      console.error(error);
      showNotification('Erro ao processar venda.', 'error');
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-black overflow-hidden relative">

      {/* Header (Fixed) */}
      <header className="px-6 py-4 flex items-center justify-between shrink-0">
        <h2 className="text-xl font-black uppercase tracking-tighter flex items-center gap-3 text-gray-900 dark:text-white transition-colors">
          <div className="bg-red-600 p-1.5 rounded-lg">
            <ShoppingBag className="text-white w-4 h-4" />
          </div>
          Nova Venda
        </h2>
        <div className="relative group flex-1 ml-4 max-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <input
            type="text"
            placeholder="Buscar..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl py-2 pl-9 pr-4 focus:ring-1 focus:ring-red-600 text-sm outline-none transition-all text-gray-900 dark:text-white"
          />
        </div>
      </header>


      {/* Main Content - Product List (Scrollable) */}
      <div className="flex-1 overflow-y-auto p-4 pb-40 space-y-3">
        {filteredInventory.map(item => (
          <div
            key={item.id}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 rounded-xl flex items-center justify-between shadow-sm"
          >
            <div className="flex-1 min-w-0 pr-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[9px] font-black bg-gray-100 dark:bg-gray-800 text-gray-500 uppercase px-1.5 py-0.5 rounded">{item.brand}</span>
                <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${item.currentStock <= item.criticalStock ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                  {item.currentStock} un
                </span>
              </div>
              <h4 className="font-bold text-gray-900 dark:text-white text-sm truncate leading-tight">{item.name}</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.model || '-'}</p>
              <p className="text-lg font-black text-red-600 mt-1">{formatCurrency(item.sellPrice)}</p>
            </div>

            <div className="flex flex-col items-end gap-2 shrink-0">
              <input
                type="number"
                min="1"
                max={item.currentStock}
                value={quantities[item.id] ?? 1}
                onChange={(e) => handleQtyChange(item.id, e.target.value)}
                className="w-12 bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-lg py-2 text-center text-sm font-bold text-gray-900 dark:text-white focus:ring-1 focus:ring-red-600 outline-none"
              />
              <button
                onClick={() => addToCartWithQty(item)}
                className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-xl active:scale-95 shadow-lg shadow-red-600/20"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>
        ))}
        {filteredInventory.length === 0 && (
          <div className="text-center py-10 text-gray-500 italic text-sm">
            Nenhum item encontrado.
          </div>
        )}
      </div>

      {/* Mobile Checkout Bar (Fixed Bottom) */}
      <div className="absolute bottom-0 left-0 w-full bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 shadow-[0_-5px_20px_rgba(0,0,0,0.1)] z-40 flex flex-col transition-transform duration-300">

        {/* Expandable Cart Section (Only visible when toggled or partially visible) */}
        <div className="px-6 py-4 space-y-4">
          {/* Customer & Total Row */}
          <div className="flex justify-between items-center bg-gray-50 dark:bg-black/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
            <div className="flex-1 mr-4">
              <label className="text-[9px] font-black uppercase text-gray-400 block mb-1">Cliente</label>
              {selectedCustomer ? (
                <div className="flex justify-between items-center group" onClick={clearCustomer}>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white text-sm leading-tight">{selectedCustomer.name}</p>
                    <p className="text-[10px] text-red-500">{selectedCustomer.phone}</p>
                  </div>
                  <X size={14} className="text-gray-400" />
                </div>
              ) : (
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Nome do cliente..."
                    className="w-full bg-transparent text-sm font-bold outline-none text-gray-900 dark:text-white placeholder:text-gray-400"
                    value={customerQuery}
                    onChange={handleCustomerInput}
                    onFocus={() => setShowCustomerResults(true)}
                  />
                  {showCustomerResults && customerQuery && (
                    <div className="absolute bottom-full left-0 mb-2 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl max-h-40 overflow-y-auto z-50">
                      {filteredCustomers.map(c => (
                        <div key={c.id} onClick={() => selectCustomer(c)} className="p-3 border-b border-gray-100 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700">
                          <p className="text-xs font-bold text-gray-900 dark:text-white">{c.name}</p>
                        </div>
                      ))}
                      {filteredCustomers.length === 0 && <div className="p-3 text-[10px] text-gray-500 italic">Usar: "{customerQuery}"</div>}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="text-right border-l border-gray-200 dark:border-gray-700 pl-4">
              <label className="text-[9px] font-black uppercase text-gray-400 block mb-1">Total à Pagar</label>
              <p className="text-xl font-black text-red-600">{formatCurrency(finalTotal)}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="relative flex-1">
              <button
                onClick={() => setIsPaymentOpen(!isPaymentOpen)}
                className="w-full bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-bold text-sm py-3.5 rounded-xl border border-transparent hover:border-gray-300 dark:hover:border-gray-600 transition-all flex items-center justify-between px-4"
              >
                <span className="flex items-center gap-2">
                  <CreditCard size={16} className="text-red-600" />
                  {paymentMethod}
                </span>
                <ChevronDown size={14} className={`transition-transform ${isPaymentOpen ? 'rotate-180' : ''}`} />
              </button>
              {isPaymentOpen && (
                <div className="absolute bottom-full left-0 w-full mb-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-50 overflow-hidden">
                  {['Pix', 'Dinheiro', 'Credito', 'Debito'].map(m => (
                    <button key={m} onClick={() => { setPaymentMethod(m as any); setIsPaymentOpen(false) }} className="w-full text-left p-3 text-sm font-bold border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-900 dark:text-white">
                      {m}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className="flex-1 bg-red-600 text-white font-black text-sm py-3.5 rounded-xl shadow-lg shadow-red-600/30 active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all flex items-center justify-center gap-2"
            >
              FINALIZAR
              <CheckCircle size={18} />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Sales;
