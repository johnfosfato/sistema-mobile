
import React, { useState } from 'react';
import { PackagePlus, Save, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import { InventoryItem } from '../types';
import CurrencyInput from '../components/CurrencyInput';
import Notification, { NotificationType } from '../components/Notification';

interface AddInventoryProps {
  showNotification: (msg: string, type: NotificationType) => void;
}

const AddInventory: React.FC<AddInventoryProps> = ({ showNotification }) => {
  /* State for Tag Input */
  const [modelInput, setModelInput] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    supplier: '',
    brand: '',
    model: '', // Keeping for legacy/description use, but focusing on compatibleModels
    compatibleModels: [] as string[],
    buyPrice: 0,
    sellPrice: 0,
    currentStock: 0,
    criticalStock: 0
  });

  const handleAddModel = (e: React.KeyboardEvent<HTMLInputElement> | React.MouseEvent) => {
    if ((e.type === 'keydown' && (e as React.KeyboardEvent).key !== 'Enter') || !modelInput.trim()) return;
    e.preventDefault();
    if (!formData.compatibleModels.includes(modelInput.trim())) {
      setFormData(prev => ({ ...prev, compatibleModels: [...prev.compatibleModels, modelInput.trim()] }));
    }
    setModelInput('');
  };

  const removeModel = (modelToRemove: string) => {
    setFormData(prev => ({ ...prev, compatibleModels: prev.compatibleModels.filter(m => m !== modelToRemove) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const newItem = {
        ...formData,
        dateAdded: new Date().toISOString()
      };

      await api.createInventoryItem(newItem);

      showNotification('Produto adicionado com sucesso!', 'success');
      setFormData({
        name: '',
        supplier: '',
        brand: '',
        model: '',
        compatibleModels: [],
        buyPrice: 0,
        sellPrice: 0,
        currentStock: 0,
        criticalStock: 0
      });
    } catch (error) {
      console.error(error);
      showNotification('Erro ao adicionar produto', 'error');
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-black overflow-hidden relative">
      <header className="px-6 py-4 shrink-0 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-white dark:bg-gray-900 z-10">
        <div>
          <h2 className="text-xl font-black uppercase tracking-tighter flex items-center gap-2 text-gray-900 dark:text-white">
            <PackagePlus className="text-red-600" size={20} />
            Novo Produto
          </h2>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">

        {/* Basic Info */}
        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-4">
          <h3 className="text-xs font-black uppercase text-gray-500 tracking-widest mb-2">Informações Básicas</h3>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Nome do Produto</label>
            <input
              required
              type="text"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 rounded-xl p-3 focus:ring-1 focus:ring-red-600 outline-none font-bold placeholder-gray-400 text-sm"
              placeholder="Ex: Kit Relação"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Marca / Fabricante</label>
            <input
              required
              type="text"
              value={formData.brand}
              onChange={e => setFormData({ ...formData, brand: e.target.value })}
              className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 rounded-xl p-3 focus:ring-1 focus:ring-red-600 outline-none font-medium text-sm"
              placeholder="Ex: Vaz / KMC"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Fornecedor</label>
            <input
              required
              type="text"
              value={formData.supplier}
              onChange={e => setFormData({ ...formData, supplier: e.target.value })}
              className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 rounded-xl p-3 focus:ring-1 focus:ring-red-600 outline-none font-medium text-sm"
            />
          </div>
        </div>

        {/* Pricing & Stock */}
        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-4">
          <h3 className="text-xs font-black uppercase text-gray-500 tracking-widest mb-2">Preços & Estoque</h3>

          <div className="grid grid-cols-2 gap-4">
            <CurrencyInput
              label="Custo (R$)"
              value={formData.buyPrice}
              onChange={val => setFormData({ ...formData, buyPrice: val })}
            />
            <CurrencyInput
              label="Venda (R$)"
              value={formData.sellPrice}
              onChange={val => setFormData({ ...formData, sellPrice: val })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Estoque Atual</label>
              <input
                required
                type="number"
                value={formData.currentStock}
                onChange={e => setFormData({ ...formData, currentStock: parseInt(e.target.value) || 0 })}
                className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 rounded-xl p-3 focus:ring-1 focus:ring-red-600 outline-none font-black text-center"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Estoque Mínimo</label>
              <input
                required
                type="number"
                value={formData.criticalStock}
                onChange={e => setFormData({ ...formData, criticalStock: parseInt(e.target.value) || 0 })}
                className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 rounded-xl p-3 focus:ring-1 focus:ring-red-600 outline-none font-bold text-center text-red-500"
              />
            </div>
          </div>
        </div>

        {/* Compatibility */}
        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-4">
          <h3 className="text-xs font-black uppercase text-gray-500 tracking-widest mb-2">Compatibilidade</h3>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Referência / Modelo</label>
            <input
              type="text"
              value={formData.model}
              onChange={e => setFormData({ ...formData, model: e.target.value })}
              placeholder="Ex: Dianteira / Traseira"
              className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 rounded-xl p-3 mb-4 focus:ring-1 focus:ring-red-600 outline-none text-sm"
            />
          </div>

          <div className="bg-gray-50 dark:bg-black/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
            <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">Motos Compatíveis</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={modelInput}
                onChange={e => setModelInput(e.target.value)}
                onKeyDown={handleAddModel}
                placeholder="Ex: Titan 160..."
                className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-lg px-3 py-2 outline-none focus:border-red-600 text-xs font-bold h-10"
              />
              <button
                type="button"
                onClick={handleAddModel}
                className="bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white px-4 rounded-lg font-bold text-xs h-10"
              >
                ADC
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {formData.compatibleModels.map(model => (
                <span key={model} className="bg-red-600 text-white px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-2 shadow-sm animate-in fade-in zoom-in">
                  {model}
                  <button type="button" onClick={() => removeModel(model)} className="hover:text-red-200 bg-white/20 rounded-full p-0.5"><AlertTriangle size={8} className="rotate-45" /></button>
                </span>
              ))}
              {formData.compatibleModels.length === 0 && <span className="text-gray-400 text-xs italic p-1">Nenhuma moto adicionada.</span>}
            </div>
          </div>
        </div>

      </form>

      {/* Floating Action Button / Bottom Bar */}
      <div className="absolute bottom-0 left-0 w-full bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 p-4 shadow-[0_-5px_20px_rgba(0,0,0,0.1)] z-30">
        <button
          onClick={handleSubmit}
          className="w-full bg-red-600 text-white font-black py-4 rounded-xl shadow-lg shadow-red-600/30 flex justify-center items-center gap-2 active:scale-95 transition-transform text-sm uppercase tracking-widest"
        >
          <PackagePlus size={20} />
          Cadastrar Item
        </button>
      </div>

    </div>
  );
};



export default AddInventory;
