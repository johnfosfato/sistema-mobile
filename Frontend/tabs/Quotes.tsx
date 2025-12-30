import React, { useState, useEffect, useRef } from 'react';
import { FileText, Printer, Search, Plus, Trash2, Users, Wrench } from 'lucide-react';
import { api } from '../services/api';
import { InventoryItem, Quote, SaleItem, Customer, ServiceCatalogItem } from '../types';
import CurrencyInput from '../components/CurrencyInput';
import Notification, { NotificationType } from '../components/Notification';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import logo from '../assets/Logo.png';

interface QuotesProps {
  showNotification: (msg: string, type: NotificationType) => void;
}

const Quotes: React.FC<QuotesProps> = ({ showNotification }) => {
  // Data State
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [catalog, setCatalog] = useState<ServiceCatalogItem[]>([]);

  // Customer Search State
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerResults, setShowCustomerResults] = useState(false);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // Bike State
  const [bikeModel, setBikeModel] = useState('');
  const [bikeYear, setBikeYear] = useState('');
  const [bikePlate, setBikePlate] = useState('');

  // Service State
  const [serviceDescription, setServiceDescription] = useState('');
  const [serviceValue, setServiceValue] = useState(0);
  const [serviceSearch, setServiceSearch] = useState('');
  const [showServiceResults, setShowServiceResults] = useState(false);

  // Items State
  const [items, setItems] = useState<SaleItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<InventoryItem[]>([]);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const serviceWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [invData, custData, catData] = await Promise.all([
          api.getInventory(),
          api.getCustomers(),
          api.getServiceCatalog()
        ]);
        setInventory(invData);
        setCustomers(custData);
        setCatalog(catData);
      } catch (error) {
        console.error("Error fetching data", error);
        showNotification("Erro ao carregar dados.", 'error');
      }
    };
    fetchData();
  }, []);

  // Customer Filter
  useEffect(() => {
    if (customerSearch.length > 0) {
      setFilteredCustomers(customers.filter(c =>
        c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
        c.phone.includes(customerSearch)
      ));
    } else {
      setFilteredCustomers([]);
    }
  }, [customerSearch, customers]);

  // Inventory Filter
  useEffect(() => {
    if (searchTerm.length >= 2) {
      setSearchResults(inventory.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase())));
    } else {
      setSearchResults([]);
    }
  }, [searchTerm, inventory]);

  // Service Catalog Filter
  const filteredCatalog = serviceSearch.length > 0 ? catalog.filter(s =>
    s.name.toLowerCase().includes(serviceSearch.toLowerCase())
  ) : [];

  const total = items.reduce((sum, i) => sum + (i.priceAtSale * i.quantity), 0) + serviceValue;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowCustomerResults(false);
      }
      if (serviceWrapperRef.current && !serviceWrapperRef.current.contains(event.target as Node)) {
        setShowServiceResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setCustomerSearch(customer.name);
    // Auto-fill bike if available
    if (customer.bikes.length > 0) {
      setBikeModel(customer.bikes[0].model);
      setBikePlate(customer.bikes[0].plate);
      setBikeYear(customer.bikes[0].year || '');
    } else {
      setBikeModel('');
      setBikePlate('');
      setBikeYear('');
    }
    setShowCustomerResults(false);
  };

  const handleSelectService = (service: ServiceCatalogItem) => {
    const parts = [
      service.name,
      service.category ? service.category.toUpperCase() : '',
      service.compatibleModels ? service.compatibleModels.join(', ') : '',
      service.years
    ].filter(Boolean).join(' - ');

    setServiceDescription(parts);
    setServiceValue(service.price);
    setServiceSearch('');
    setShowServiceResults(false);
  };

  const addItem = (item: InventoryItem, qty: number) => {
    const existing = items.find(i => i.itemId === item.id);
    if (existing) {
      setItems(items.map(i => i.itemId === item.id ? { ...i, quantity: i.quantity + qty } : i));
    } else {
      setItems([...items, { itemId: item.id, quantity: qty, priceAtSale: item.sellPrice }]);
    }
    setSearchTerm('');
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const handleGeneratePDF = async () => {
    if (!customerSearch) return showNotification('Informe o nome do cliente para gerar o orçamento.', 'warning');

    // 1. Save Quote via API
    const newQuote = {
      customerName: customerSearch,
      customerPhone: selectedCustomer?.phone,
      bikeModel,
      bikeYear,
      bikePlate,
      items,
      serviceDescription,
      serviceValue,
      totalValue: total,
      date: new Date().toISOString()
    };

    try {
      await api.createQuote(newQuote);

      // 2. Generate PDF
      const doc = new jsPDF();

      // -- Header --
      try {
        const img = new Image();
        img.src = logo;
        doc.addImage(img, 'PNG', 15, 10, 30, 30);
      } catch (err) {
        console.error("Erro ao carregar logo no PDF", err);
      }

      doc.setFontSize(22);
      doc.setTextColor(220, 38, 38);
      doc.setFont('helvetica', 'bold');
      doc.text("MGR Motos", 55, 20);

      doc.setFontSize(10);
      doc.setTextColor(80);
      doc.setFont('helvetica', 'normal');
      doc.text("Peças e Serviços Especializados", 55, 25);
      doc.text("Avenida Rio Solimões Q81 N•23 Ananindeua pá", 55, 30);
      doc.text("91 9243-6239 / 91 8753-0864 | Instagram: @mgrmotos", 55, 35);

      doc.setDrawColor(200);
      doc.line(15, 45, 195, 45);

      // -- Client Info --
      doc.setFontSize(14);
      doc.setTextColor(0);
      doc.setFont('helvetica', 'bold');
      doc.text("ORÇAMENTO", 15, 55);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      const dateStr = new Date().toLocaleDateString('pt-BR');
      doc.text(`Cliente: ${customerSearch} `, 15, 62);
      if (selectedCustomer?.phone) doc.text(`Contato: ${selectedCustomer?.phone} `, 15, 67);

      let yPos = selectedCustomer?.phone ? 72 : 67;

      const vehicleInfo = [bikeModel, bikeYear, bikePlate].filter(Boolean).join(' - ');
      if (vehicleInfo) {
        doc.text(`Veículo: ${vehicleInfo}`, 15, yPos);
        yPos += 5;
      }

      doc.text(`Data: ${dateStr} `, 140, 62);



      // -- Table --
      const tableBody = items.map(item => {
        const product = inventory.find(i => i.id === item.itemId);
        return [
          product?.name || 'Item não encontrado',
          item.quantity,
          formatCurrency(item.priceAtSale),
          formatCurrency(item.priceAtSale * item.quantity)
        ];
      });

      if (serviceValue > 0) {
        tableBody.push([
          `Mão de Obra: ${serviceDescription} `,
          1,
          formatCurrency(serviceValue),
          formatCurrency(serviceValue)
        ]);
      }

      autoTable(doc, {
        startY: yPos + 5,
        head: [['Descrição', 'Qtd', 'Valor Unit.', 'Total']],
        body: tableBody as any,
        foot: [['', '', 'TOTAL GERAL', formatCurrency(total)]],
        theme: 'grid',
        headStyles: { fillColor: [220, 38, 38], textColor: [255, 255, 255], fontStyle: 'bold' },
        footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' },
        styles: { fontSize: 10, cellPadding: 3 }
      });

      const finalY = (doc as any).lastAutoTable.finalY || 150;
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text("Este orçamento é válido por 15 dias.", 15, finalY + 10);
      doc.text("Obrigado pela preferência!", 15, finalY + 15);

      doc.save(`Orcamento_${customerSearch.replace(/\s+/g, '_')}_${dateStr.replace(/\//g, '-')}.pdf`);
      showNotification('Orçamento salvo e PDF gerado com sucesso!', 'success');

      // Reset
      setCustomerSearch('');
      setSelectedCustomer(null);
      setBikeModel(''); setBikeYear(''); setBikePlate('');
      setItems([]);
      setServiceDescription('');
      setServiceValue(0);

    } catch (err) {
      console.error(err);
      showNotification('Erro ao salvar orçamento.', 'error');
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-black overflow-hidden relative">
      <header className="px-6 py-4 shrink-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center z-10 transition-colors">
        <h2 className="text-xl font-black uppercase tracking-tighter text-gray-900 dark:text-white flex items-center gap-2">
          <FileText className="text-red-600" size={20} />
          Orçamentos
        </h2>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-40">
        {/* Customer Section */}
        <div ref={wrapperRef} className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm transition-colors">
          <h3 className="text-sm font-black uppercase text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Users size={16} className="text-red-600" /> Cliente
          </h3>
          <div className="relative mb-4">
            <label className="text-[10px] font-bold uppercase text-gray-400 mb-2 block">Nome / Telefone</label>
            <Search className="absolute left-4 top-[38px] text-gray-400" size={16} />
            <input
              type="text"
              value={customerSearch}
              onChange={e => {
                setCustomerSearch(e.target.value);
                setShowCustomerResults(true);
                if (!e.target.value) setSelectedCustomer(null);
              }}
              onFocus={() => setShowCustomerResults(true)}
              className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl py-3 pl-12 text-gray-900 dark:text-white font-bold outline-none focus:ring-1 focus:ring-red-600 transition-colors"
              placeholder="Buscar cliente..."
            />
            {/* Results Dropdown */}
            {showCustomerResults && customerSearch.length > 0 && (
              <div className="absolute z-20 w-full mt-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl max-h-60 overflow-y-auto transition-colors">
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map(customer => (
                    <button
                      key={customer.id}
                      onClick={() => handleSelectCustomer(customer)}
                      className="w-full text-left p-4 hover:bg-gray-50 dark:hover:bg-gray-800 border-b border-gray-100 dark:border-gray-800 last:border-0 transition-colors"
                    >
                      <span className="font-bold block text-gray-900 dark:text-white">{customer.name}</span>
                      <span className="text-xs text-gray-500">{customer.phone}</span>
                    </button>
                  ))
                ) : (
                  <div className="p-4 text-center text-gray-500 text-xs">Nenhum cliente encontrado</div>
                )}
              </div>
            )}
          </div>

          {/* Vehicle Inputs */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-[10px] font-bold uppercase text-gray-400 mb-2 block">Modelo da Moto</label>
              <input
                type="text"
                value={bikeModel}
                onChange={e => setBikeModel(e.target.value)}
                className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 font-bold text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-red-600 transition-colors"
                placeholder="Ex: Honda CG 160"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-gray-400 mb-2 block">Placa</label>
              <input
                type="text"
                value={bikePlate}
                onChange={e => setBikePlate(e.target.value)}
                className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 font-bold text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-red-600 uppercase transition-colors"
                placeholder="ABC-1234"
                maxLength={8}
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-gray-400 mb-2 block">Ano</label>
              <input
                type="text"
                value={bikeYear}
                onChange={e => setBikeYear(e.target.value)}
                className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 font-bold text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-red-600 transition-colors"
                placeholder="2024"
                maxLength={4}
              />
            </div>
          </div>
          {/* Bike Selection Buttons */}
          {selectedCustomer && selectedCustomer.bikes && selectedCustomer.bikes.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-2 mt-4 no-scrollbar">
              {selectedCustomer.bikes.map((bike, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setBikeModel(bike.model);
                    setBikePlate(bike.plate);
                    setBikeYear(bike.year || '');
                  }}
                  className="bg-gray-100 dark:bg-gray-800 text-xs font-bold px-3 py-2 rounded-lg text-gray-700 dark:text-gray-300 whitespace-nowrap border border-transparent active:border-red-600 transition-colors"
                >
                  {bike.model}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Items Section */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm transition-colors">
          <h3 className="text-sm font-black uppercase text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Wrench size={16} className="text-red-600" /> Peças e Serviços
          </h3>

          <div className="relative mb-6">
            <label className="text-[10px] font-bold uppercase text-gray-400 mb-2 block">Adicionar Peça</label>
            <Search className="absolute left-4 top-[38px] text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Buscar peça..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl py-3 pl-12 text-sm font-bold text-gray-900 dark:text-white focus:ring-1 focus:ring-red-600 outline-none transition-colors"
            />
            {/* Results ONLY if search term exists */}
            {searchTerm.length >= 2 && (
              <div className="absolute z-10 w-full mt-2 space-y-2 max-h-60 overflow-y-auto border border-gray-200 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900 shadow-xl p-2">
                {searchResults.length > 0 ? searchResults.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex-1">
                      <span className="text-sm font-bold text-gray-900 dark:text-white block">{item.name}</span>
                      <span className="text-xs text-red-600 font-bold">{formatCurrency(item.sellPrice)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        defaultValue="1"
                        id={`qty-${item.id}`}
                        className="w-12 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-1 py-1 text-center text-sm font-bold outline-none"
                      />
                      <button onClick={() => {
                        const qtyInput = document.getElementById(`qty-${item.id}`) as HTMLInputElement;
                        const qty = parseInt(qtyInput.value) || 1;
                        addItem(item, qty);
                      }} className="bg-red-600 text-white p-2 rounded-lg shadow-lg shadow-red-600/20 active:scale-90 transition-transform">
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                )) : (
                  <p className="text-center text-gray-500 text-xs py-2">Nenhuma peça encontrada.</p>
                )}
              </div>
            )}
          </div>

          {/* Selected Items List */}
          {items.length > 0 && (
            <div className="mb-6 space-y-2 bg-gray-50 dark:bg-black/20 p-4 rounded-2xl">
              <label className="text-[10px] font-black uppercase text-gray-400 mb-2 block">Itens Selecionados</label>
              {items.map(item => {
                const product = inventory.find(i => i.id === item.itemId);
                return (
                  <div key={item.itemId} className="flex justify-between items-center text-sm p-2 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-800/50 shadow-sm">
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-800 dark:text-gray-200">{product?.name || 'Item'}</span>
                      <span className="text-xs text-gray-500">x{item.quantity}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-gray-900 dark:text-white">{formatCurrency(item.priceAtSale * item.quantity)}</span>
                      <button onClick={() => setItems(items.filter(i => i.itemId !== item.itemId))} className="text-gray-400 hover:text-red-500"><Trash2 size={16} /></button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Service Catalog Integration */}
          <div className="relative mb-4" ref={serviceWrapperRef}>
            <label className="text-[10px] font-bold uppercase text-gray-400 mb-2 block">Mão de Obra</label>
            <div className="relative">
              <Wrench className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Buscar ou descrever..."
                value={serviceSearch}
                onChange={(e) => {
                  setServiceSearch(e.target.value);
                  setShowServiceResults(true);
                }}
                onFocus={() => setShowServiceResults(true)}
                className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl py-3 pl-12 text-sm font-bold text-gray-900 dark:text-white focus:ring-1 focus:ring-red-600 outline-none transition-colors"
              />
            </div>
            {/* Catalog Results */}
            {showServiceResults && serviceSearch.length > 0 && (
              <div className="absolute z-20 w-full mt-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                {filteredCatalog.length > 0 ? filteredCatalog.map(service => (
                  <button
                    key={service.id}
                    onClick={() => handleSelectService(service)}
                    className="w-full text-left p-4 hover:bg-gray-50 dark:hover:bg-gray-800 border-b border-gray-100 dark:border-gray-800 last:border-0 transition-colors"
                  >
                    <span className="text-sm font-bold text-gray-900 dark:text-white block">{service.name}</span>
                    <span className="text-[10px] text-gray-500 uppercase">{service.category}</span>
                    <span className="text-xs font-bold text-red-600 block mt-1">{formatCurrency(service.price)}</span>
                  </button>
                )) : (
                  <div className="p-3 text-center text-gray-500 text-xs">Nenhum serviço encontrado</div>
                )}
              </div>
            )}
          </div>

          <textarea
            value={serviceDescription}
            onChange={e => setServiceDescription(e.target.value)}
            className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-4 mb-4 outline-none focus:ring-1 focus:ring-red-600 text-gray-900 dark:text-white text-sm font-medium resize-none transition-colors"
            rows={2}
            placeholder="Descrição do serviço..."
          />
          <CurrencyInput value={serviceValue} onChange={setServiceValue} label="Valor Mão de Obra" />
        </div>
      </div>

      {/* Bottom Fixed Bar */}
      <div className="absolute bottom-0 left-0 w-full bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 p-6 shadow-2xl z-20 pb-8">
        <div className="flex justify-between items-end mb-4">
          <div className="text-gray-500 dark:text-gray-400 text-xs uppercase font-bold">Total Estimado</div>
          <div className="text-3xl font-black text-red-600 tracking-tighter">{formatCurrency(total)}</div>
        </div>
        <button
          onClick={handleGeneratePDF}
          className="w-full bg-gray-900 dark:bg-white text-white dark:text-black font-black py-4 rounded-xl shadow-lg uppercase tracking-widest flex items-center justify-center gap-3 active:scale-95 transition-transform"
        >
          <Printer size={20} />
          Gerar Proposta PDF
        </button>
      </div>
    </div>
  );
};

export default Quotes;
