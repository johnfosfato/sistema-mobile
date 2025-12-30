import React, { useState, useEffect } from 'react';
import { Search, Save, User, FileText, Plus, Trash2, Wrench, Bike, Tag } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { api } from '../services/api';
import { Customer, InventoryItem, ServiceOrder, ServiceOrderItem, ServiceCatalogItem } from '../types';
import Notification, { NotificationType } from '../components/Notification';
import logo from '../assets/Logo.png';

interface ServiceOrdersProps {
    user: { name: string; role: string };
    showNotification: (message: string, type: NotificationType) => void;
}

const ServiceOrders: React.FC<ServiceOrdersProps> = ({ user, showNotification }) => {
    const [activeTab, setActiveTab] = useState<'create' | 'list'>('create');

    // Creation States
    const [customerSearch, setCustomerSearch] = useState('');
    const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

    const [bikeModel, setBikeModel] = useState('');
    const [bikeYear, setBikeYear] = useState('');
    const [bikePlate, setBikePlate] = useState('');

    const [status, setStatus] = useState<'Pendente' | 'Em Andamento' | 'Concluído' | 'Cancelado'>('Pendente');
    const [mechanic, setMechanic] = useState(user.name || '');
    const [observations, setObservations] = useState('');
    const [workDescription, setWorkDescription] = useState('');

    // Items State
    const [items, setItems] = useState<ServiceOrderItem[]>([]);
    const [itemSearch, setItemSearch] = useState('');
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [filteredInventory, setFilteredInventory] = useState<InventoryItem[]>([]);
    const [selectedInventoryItem, setSelectedInventoryItem] = useState<InventoryItem | null>(null);
    const [itemQuantity, setItemQuantity] = useState(1);

    // Labor/Service addition
    const [serviceDescription, setServiceDescription] = useState('');
    const [servicePrice, setServicePrice] = useState('');
    const [catalog, setCatalog] = useState<ServiceCatalogItem[]>([]);
    const [filteredCatalog, setFilteredCatalog] = useState<ServiceCatalogItem[]>([]);
    const [showCatalogSuggestions, setShowCatalogSuggestions] = useState(false);

    // List States
    const [orders, setOrders] = useState<ServiceOrder[]>([]);
    const [listSearch, setListSearch] = useState('');

    // Load Data Effect
    useEffect(() => {
        const loadData = async () => {
            try {
                const [invData, soData, catalogData, custData] = await Promise.all([
                    api.getInventory(),
                    api.getServiceOrders(),
                    api.getServiceCatalog(),
                    api.getCustomers()
                ]);
                setInventory(invData);
                setOrders(soData);
                setCatalog(catalogData);
                // We keep allCustomers separately if needed for search
            } catch (error) {
                console.error("Error loading data", error);
            }
        };
        loadData();
    }, []);

    // Catalog Search Logic (Optimized)
    useEffect(() => {
        let matches: ServiceCatalogItem[] = [];

        if (serviceDescription.length > 0) {
            matches = catalog.filter(s =>
                s.name.toLowerCase().includes(serviceDescription.toLowerCase()) ||
                (s.category && s.category.toLowerCase().includes(serviceDescription.toLowerCase()))
            );
        } else if (showCatalogSuggestions && bikeModel) {
            matches = catalog.filter(s =>
                s.compatibleModels.length === 0 ||
                s.compatibleModels.some(m => bikeModel.toLowerCase().includes(m.toLowerCase()))
            );
        } else if (showCatalogSuggestions) {
            matches = catalog;
        }

        if (bikeModel && matches.length > 0) {
            matches.sort((a, b) => {
                const aMatch = a.compatibleModels.some(m => bikeModel.toLowerCase().includes(m.toLowerCase()));
                const bMatch = b.compatibleModels.some(m => bikeModel.toLowerCase().includes(m.toLowerCase()));
                if (aMatch && !bMatch) return -1;
                if (!aMatch && bMatch) return 1;
                return 0;
            });
        }
        setFilteredCatalog(matches.slice(0, 10));
    }, [serviceDescription, bikeModel, catalog, showCatalogSuggestions]);

    // Customer Search Logic
    useEffect(() => {
        if (customerSearch.length > 1 && !selectedCustomer) {
            // Since we don't store "allCustomers" in state to avoid lag, we might want to fetch or optimize this.
            // For now, let's assume we can fetch customers on mount or every time.
            // A better approach is to fetch customers once on mount into a state ref or variable.
            // Given the component structure, let's fetch customers in the first useEffect and store them.
            // Refactoring to add 'allCustomers' state is better.

            // Temporary fix: fetch if not cached or rely on separate state
            // Re-implementing the search to use local cache if possible or just fetch
            // But since I changed the first useEffect, let's use a state for allCustomers
        }
    }, [customerSearch, selectedCustomer]);

    // Add allCustomers state
    const [allCustomers, setAllCustomers] = useState<Customer[]>([]);

    useEffect(() => {
        api.getCustomers().then(setAllCustomers);
    }, []);

    useEffect(() => {
        if (customerSearch.length > 1 && !selectedCustomer) {
            setFilteredCustomers(
                allCustomers.filter(c =>
                    c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                    c.phone.includes(customerSearch)
                )
            );
        } else {
            setFilteredCustomers([]);
        }
    }, [customerSearch, selectedCustomer, allCustomers]);


    const handleSelectCustomer = (customer: Customer) => {
        setSelectedCustomer(customer);
        setCustomerSearch(customer.name);
        setFilteredCustomers([]);

        if (customer.bikes && customer.bikes.length > 0) {
            setBikeModel(customer.bikes[0].model);
            setBikePlate(customer.bikes[0].plate);
            setBikeYear(customer.bikes[0].year || '');
        } else {
            setBikeModel('');
            setBikePlate('');
            setBikeYear('');
        }
    };

    const handleSelectBike = (bike: { model: string; plate: string; year?: string }) => {
        setBikeModel(bike.model);
        setBikePlate(bike.plate);
        setBikeYear(bike.year || '');
    };

    // Inventory Search
    useEffect(() => {
        if (itemSearch.length > 1) {
            setFilteredInventory(
                inventory.filter(i =>
                    i.name.toLowerCase().includes(itemSearch.toLowerCase()) ||
                    i.model.toLowerCase().includes(itemSearch.toLowerCase()) ||
                    (i.compatibleModels && i.compatibleModels.some(m => m.toLowerCase().includes(itemSearch.toLowerCase())))
                )
            );
        } else {
            setFilteredInventory([]);
        }
    }, [itemSearch, inventory]);

    const addPart = (invItem: InventoryItem) => {
        const newItem: ServiceOrderItem = {
            id: invItem.id,
            name: invItem.name,
            quantity: itemQuantity,
            unitPrice: invItem.sellPrice,
            total: invItem.sellPrice * itemQuantity,
            type: 'part'
        };
        setItems([...items, newItem]);
        setItemSearch('');
        setFilteredInventory([]);
        setItemQuantity(1);
    };

    const handleSelectCatalogItem = (item: ServiceCatalogItem) => {
        setServiceDescription(item.name);
        setServicePrice(item.price.toFixed(2).replace('.', ','));
        setShowCatalogSuggestions(false);
    };

    const addLabor = () => {
        if (!serviceDescription || !servicePrice) return;
        const price = parseFloat(servicePrice.toString().replace(',', '.'));
        if (isNaN(price)) return;

        const newItem: ServiceOrderItem = {
            id: Math.random().toString(36).substr(2, 9),
            name: serviceDescription,
            quantity: 1,
            unitPrice: price,
            total: price,
            type: 'service'
        };
        setItems([...items, newItem]);
        setServiceDescription('');
        setServicePrice('');
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const calculateTotal = () => items.reduce((sum, item) => sum + item.total, 0);

    const handleSave = async () => {
        if (!customerSearch) {
            showNotification('Informe o nome do cliente!', 'error');
            return;
        }

        // Allow creating OS without a registered customer object (Manual Entry)
        // If selectedCustomer is null, we assume it's a new/walk-in customer or just name reference
        const customerId = selectedCustomer ? selectedCustomer.id : null;
        const customerName = selectedCustomer ? selectedCustomer.name : customerSearch;
        const customerPhone = selectedCustomer ? selectedCustomer.phone : '';

        const newOrder: any = {
            // id: generated by backend usually, but for now we let backend handle it or send null
            customerId: customerId,
            customerName: customerName,
            bikeModel,
            bikePlate,
            bikeYear,
            mechanic,
            status,
            items,
            totalParts: items.filter(i => i.type === 'part').reduce((sum, i) => sum + i.total, 0),
            totalLabor: items.filter(i => i.type === 'service').reduce((sum, i) => sum + i.total, 0),
            totalValue: calculateTotal(),
            date: new Date().toISOString(),
            observations,
            workDescription
        };

        try {
            await api.createServiceOrder(newOrder);
            showNotification('Ordem de Serviço salva com sucesso!', 'success');

            // Reload list
            const updatedOrders = await api.getServiceOrders();
            setOrders(updatedOrders);

            // Reset form
            setSelectedCustomer(null);
            setCustomerSearch('');
            setBikeModel('');
            setBikePlate('');
            setBikeYear('');
            setItems([]);
            setObservations('');
            setWorkDescription('');
            setActiveTab('list');
        } catch (error) {
            console.error("Error saving OS", error);
            showNotification('Erro ao salvar Ordem de Serviço.', 'error');
        }
    };

    const generatePDF = (order: ServiceOrder) => {
        const doc = new jsPDF();

        // Logo
        try {
            const img = new Image();
            img.src = logo;
            doc.addImage(img, 'PNG', 15, 10, 30, 30);
        } catch (e) {
            console.error('Erro ao carregar logo', e);
        }

        // Company Info
        doc.setFontSize(22);
        doc.setTextColor(220, 38, 38); // Red-600
        doc.setFont('helvetica', 'bold');
        doc.text("MGR Motos", 55, 20);

        doc.setFontSize(10);
        doc.setTextColor(80);
        doc.setFont('helvetica', 'normal');
        doc.text("Peças e Serviços Especializados", 55, 25);
        doc.text("Avenida Rio Solimões Q81 N•23 Ananindeua pá", 55, 30);
        doc.text("91 9243-6239 / 91 8753-0864 | Instagram: @mgrmotos", 55, 35);

        // Divider
        doc.setDrawColor(200);
        doc.line(15, 45, 195, 45);

        // -- Order Info --
        doc.setFontSize(14);
        doc.setTextColor(0); // Black
        doc.setFont('helvetica', 'bold');
        // Format readable ID (if UUID, take last 6 chars, otherwise use full)
        const displayId = order.id.length > 8 ? `...${order.id.slice(-6).toUpperCase()}` : order.id;

        doc.text(`ORDEM DE SERVIÇO N° ${displayId}`, 15, 55);

        // Status & Date on right
        doc.setFontSize(10);
        doc.setTextColor(80);
        doc.text(`Data: ${new Date(order.date).toLocaleDateString()}`, 140, 55);
        // Status removed as requested

        // Customer & Vehicle Block
        doc.setFontSize(11);
        doc.setTextColor(0);
        doc.text(`Cliente: ${order.customerName}`, 15, 65);
        if (order.customerPhone) doc.text(`Telefone: ${order.customerPhone}`, 15, 70);

        doc.text(`Veículo: ${order.bikeModel} - ${order.bikePlate}`, 15, 75); // Compact vehicle info
        doc.text(`Mecânico: ${order.mechanic}`, 140, 65);

        let finalY = 78;

        // Work Description
        if (order.workDescription) {
            finalY += 5;
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.text('Descrição dos Serviços:', 15, finalY);
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            const descLines = doc.splitTextToSize(order.workDescription, 180);
            doc.text(descLines, 15, finalY + 5);
            finalY += (descLines.length * 4) + 8;
        }

        // Items Table
        const tableMode = order.items.map(item => [
            item.type === 'part' ? 'PEÇA' : 'M.O.',
            item.name,
            item.quantity,
            new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.unitPrice),
            new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.total)
        ]);

        autoTable(doc, {
            startY: finalY + 5,
            head: [['Tipo', 'Descrição', 'Qtd', 'Unit.', 'Total']],
            body: tableMode,
            theme: 'striped',
            headStyles: {
                fillColor: [220, 38, 38],
                textColor: [255, 255, 255],
                fontStyle: 'bold'
            },
            styles: { fontSize: 9, cellPadding: 2 },
            columnStyles: { 0: { cellWidth: 20 }, 3: { halign: 'right' }, 4: { halign: 'right', fontStyle: 'bold' } } as any,
        });

        // Totals
        const totalY = (doc as any).lastAutoTable.finalY + 10;

        doc.setFontSize(14);
        doc.setTextColor(220, 38, 38);
        doc.setFont('helvetica', 'bold');
        doc.text(`TOTAL: ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(order.totalValue)}`, 140, totalY + 10);

        // Observations (Bottom)
        let obsY = totalY + 25;
        if (order.observations) {
            doc.setFontSize(10);
            doc.setTextColor(0);
            doc.setFont('helvetica', 'bold');
            doc.text('Observações:', 15, obsY);
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            const obsLines = doc.splitTextToSize(order.observations, 180);
            doc.text(obsLines, 15, obsY + 5);
        }

        // Signatures
        const pageHeight = doc.internal.pageSize.height;
        doc.setDrawColor(100);
        doc.line(20, pageHeight - 30, 90, pageHeight - 30);
        doc.line(120, pageHeight - 30, 190, pageHeight - 30);

        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.text('Assinatura do Cliente', 55, pageHeight - 25, { align: 'center' });
        doc.text('Assinatura do Técnico', 155, pageHeight - 25, { align: 'center' });

        doc.save(`OS-${order.id}.pdf`);
    };

    return (
        <div className="p-6 space-y-6">
            <header className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-black uppercase tracking-tighter text-gray-900 dark:text-white">Ordens de Serviço</h2>
                    <p className="text-gray-500 dark:text-gray-400">Gerenciamento completo de manutenções.</p>
                </div>
                <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-2xl border border-gray-200 dark:border-gray-800 transition-colors">
                    <button onClick={() => setActiveTab('create')} className={`px-6 py-2 rounded-xl text-xs font-black uppercase transition-all ${activeTab === 'create' ? 'bg-red-600 text-white' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}>Nova O.S.</button>
                    <button onClick={() => setActiveTab('list')} className={`px-6 py-2 rounded-xl text-xs font-black uppercase transition-all ${activeTab === 'list' ? 'bg-red-600 text-white' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}>Listar O.S.</button>
                </div>
            </header>

            {activeTab === 'create' ? (
                <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-xl dark:shadow-2xl space-y-8 animate-fade-in transition-colors">
                    {/* Customer & Vehicle */}
                    <div className="space-y-4">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-2 transition-colors">
                            <User className="text-red-600" /> Cliente e Veículo
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="relative">
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Buscar Cliente</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 focus:border-red-600 outline-none transition-colors"
                                        placeholder="Nome ou telefone..."
                                        value={customerSearch}
                                        onChange={(e) => {
                                            setCustomerSearch(e.target.value);
                                            if (!e.target.value) setSelectedCustomer(null);
                                        }}
                                    />

                                    <button className="bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-white p-3 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"><Search size={20} /></button>
                                </div>
                                {/* Customer Dropdown */}
                                {filteredCustomers.length > 0 && !selectedCustomer && (
                                    <div className="absolute z-10 w-full mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                                        {filteredCustomers.map(c => (
                                            <div key={c.id} onClick={() => handleSelectCustomer(c)} className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-gray-900 dark:text-white flex justify-between items-center transition-colors">
                                                <span className="font-bold">{c.name}</span>
                                                <span className="text-xs text-gray-500">{c.phone}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {selectedCustomer?.bikes && selectedCustomer.bikes.length > 0 && (
                                <div className="col-span-1 md:col-span-2 flex gap-2 overflow-x-auto pb-2">
                                    {selectedCustomer.bikes.map((b, i) => (
                                        <button
                                            key={i}
                                            onClick={() => handleSelectBike(b)}
                                            className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all ${bikePlate === b.plate
                                                ? 'bg-red-600 text-white border-red-600'
                                                : 'bg-gray-50 dark:bg-black text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-800 hover:border-gray-400 dark:hover:border-gray-600'
                                                }`}
                                        >
                                            <div className="flex items-center gap-2">
                                                <Bike size={14} />
                                                <span>{b.model} ({b.plate})</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}


                            <div className="grid grid-cols-3 gap-4 md:col-span-2">
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Modelo</label>
                                    <input type="text" className="w-full bg-white dark:bg-black/50 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 outline-none transition-colors focus:border-red-600" value={bikeModel} onChange={e => setBikeModel(e.target.value)} />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Placa</label>
                                    <input type="text" className="w-full bg-white dark:bg-black/50 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 outline-none transition-colors focus:border-red-600 font-mono uppercase" value={bikePlate} onChange={e => setBikePlate(e.target.value.toUpperCase())} />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Ano</label>
                                    <input type="text" className="w-full bg-white dark:bg-black/50 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 outline-none transition-colors focus:border-red-600" value={bikeYear} onChange={e => setBikeYear(e.target.value)} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Details */}
                    <div className="space-y-4">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-2 transition-colors">
                            <FileText className="text-red-600" /> Detalhes da Ordem
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Mecânico Responsável</label>
                                <input
                                    type="text"
                                    className="w-full bg-gray-100 dark:bg-black/50 border border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 rounded-xl px-4 py-3 cursor-not-allowed outline-none transition-colors"
                                    value={user.name}
                                    readOnly
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Descrição do Serviço (Realizado / A Fazer)</label>
                                <textarea
                                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 focus:border-red-600 outline-none h-24 resize-none mb-4 transition-colors"
                                    value={workDescription}
                                    onChange={(e) => setWorkDescription(e.target.value)}
                                    placeholder="Descreva detalhadamente o serviço..."
                                />

                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Observações Gerais</label>
                                <textarea
                                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 focus:border-red-600 outline-none h-24 resize-none transition-colors"
                                    value={observations}
                                    onChange={(e) => setObservations(e.target.value)}
                                    placeholder="Outras observações, defeitos relatados pelo cliente, etc..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Items & Services */}
                    <div className="space-y-6">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-2 transition-colors">
                            <Wrench className="text-red-600" /> Peças e Serviços
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Add Parts */}
                            <div className="bg-gray-50 dark:bg-black/40 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 transition-colors">
                                <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-4 uppercase text-xs tracking-wider">Adicionar Peça</h4>
                                <div className="space-y-3">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:border-red-600 outline-none transition-colors"
                                            placeholder="Buscar peça..."
                                            value={itemSearch}
                                            onChange={(e) => setItemSearch(e.target.value)}
                                        />
                                        {filteredInventory.length > 0 && (
                                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl max-h-40 overflow-y-auto">
                                                {filteredInventory.map(item => (
                                                    <div key={item.id} onClick={() => addPart(item)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-gray-900 dark:text-white text-sm flex justify-between transition-colors">
                                                        <span>{item.name}</span>
                                                        <span className="font-mono text-xs text-red-600">R$ {item.sellPrice.toFixed(2)}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Add Labor */}
                            <div className="bg-gray-50 dark:bg-black/40 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 transition-colors">
                                <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-4 uppercase text-xs tracking-wider flex justify-between items-center">
                                    Adicionar Mão de Obra
                                    {bikeModel && <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Para {bikeModel}</span>}
                                </h4>
                                <div className="flex gap-2 items-start relative">
                                    <div className="flex-1 w-full">
                                        <input
                                            type="text"
                                            placeholder="Descrição (ex: Limpeza carb.)"
                                            className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:border-red-600 outline-none transition-colors"
                                            value={serviceDescription}
                                            onChange={(e) => {
                                                setServiceDescription(e.target.value);
                                                setShowCatalogSuggestions(true);
                                            }}
                                            onFocus={() => setShowCatalogSuggestions(true)}
                                            onBlur={() => setTimeout(() => setShowCatalogSuggestions(false), 200)}
                                            autoComplete="off"
                                        />

                                        {/* Catalog Suggestions */}
                                        {showCatalogSuggestions && filteredCatalog.length > 0 && (
                                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl max-h-48 overflow-y-auto left-0">
                                                <div className="text-[10px] uppercase font-bold text-gray-400 px-3 py-2 border-b border-gray-100 dark:border-gray-700">Sugestões do Catálogo</div>
                                                {filteredCatalog.map(catItem => (
                                                    <div
                                                        key={catItem.id}
                                                        onClick={() => handleSelectCatalogItem(catItem)}
                                                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-gray-900 dark:text-white text-sm flex justify-between items-center transition-colors group"
                                                    >
                                                        <div className="flex-1 pr-2">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className="font-medium">{catItem.name}</span>
                                                                {catItem.category && <span className="text-[9px] bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded font-black uppercase">{catItem.category}</span>}
                                                            </div>

                                                            {catItem.compatibleModels.length > 0 && (
                                                                <div className="text-[10px] text-gray-500">
                                                                    Compatível: {catItem.compatibleModels.slice(0, 3).join(', ')}{catItem.compatibleModels.length > 3 ? '...' : ''}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            {bikeModel && catItem.compatibleModels.some(m => bikeModel.toLowerCase().includes(m.toLowerCase())) && (
                                                                <span className="text-[10px] bg-green-100 text-green-600 px-1 rounded animate-pulse">Recomendado</span>
                                                            )}
                                                            <span className="font-mono text-xs text-red-600 font-bold group-hover:scale-110 transition-transform whitespace-nowrap">
                                                                R$ {catItem.price.toFixed(2)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <input
                                        type="text"
                                        placeholder="Preço"
                                        className="w-24 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:border-red-600 outline-none transition-colors"
                                        value={servicePrice}
                                        onChange={(e) => setServicePrice(e.target.value)}
                                    />
                                    <button onClick={addLabor} className="bg-red-600 text-white p-2 rounded-lg hover:bg-red-700"><Plus size={18} /></button>
                                </div>
                            </div>
                        </div>

                        {/* Items List (Card View) */}
                        <div className="space-y-3">
                            {items.length === 0 ? (
                                <div className="text-center py-8 text-gray-500 text-xs italic bg-gray-50 dark:bg-black/20 rounded-2xl border border-gray-100 dark:border-gray-800">
                                    Nenhum item adicionado à O.S.
                                </div>
                            ) : (
                                items.map((item, idx) => (
                                    <div key={idx} className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col gap-2 transition-colors">
                                        <div className="flex justify-between items-start">
                                            <div className="flex items-center gap-2">
                                                <span className={`text-[9px] font-black uppercase px-2 py-1 rounded tracking-wide ${item.type === 'part' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'}`}>
                                                    {item.type === 'part' ? 'PEÇA' : 'M.O.'}
                                                </span>
                                                <span className="font-bold text-sm text-gray-900 dark:text-white">{item.name}</span>
                                            </div>
                                            <button onClick={() => removeItem(idx)} className="text-gray-400 hover:text-red-600 transition-colors p-1">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                        <div className="flex justify-between items-center text-xs text-gray-500 pl-1">
                                            <div className="flex gap-4">
                                                <span>Qtd: <b className="text-gray-900 dark:text-white">{item.quantity}</b></span>
                                                <span>Unit: <b className="text-gray-900 dark:text-white">R$ {item.unitPrice.toFixed(2)}</b></span>
                                            </div>
                                            <span className="font-mono font-black text-gray-900 dark:text-white text-sm">R$ {item.total.toFixed(2)}</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Totals */}
                        <div className="flex justify-end pt-4">
                            <div className="bg-gray-100 dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 w-full max-w-sm space-y-3 transition-colors">
                                <div className="flex justify-between text-gray-400 text-sm">
                                    <span>Total Peças</span>
                                    <span>R$ {items.filter(i => i.type === 'part').reduce((sum, i) => sum + i.total, 0).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-400 text-sm">
                                    <span>Total Serviços</span>
                                    <span>R$ {items.filter(i => i.type === 'service').reduce((sum, i) => sum + i.total, 0).toFixed(2)}</span>
                                </div>
                                <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between items-center transition-colors">
                                    <span className="font-bold text-gray-900 dark:text-white uppercase text-sm">Valor Total</span>
                                    <span className="text-2xl font-black text-red-600 dark:text-red-500">R$ {calculateTotal().toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-800 transition-colors">
                            <button onClick={handleSave} className="flex items-center gap-2 bg-gray-900 dark:bg-white text-white dark:text-black font-black py-4 px-8 rounded-xl hover:bg-gray-800 dark:hover:bg-gray-200 transition shadow-lg text-sm uppercase tracking-widest w-full justify-center">
                                <Save size={18} /> Salvar O.S.
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl overflow-hidden shadow-xl dark:shadow-2xl animate-fade-in transition-colors flex flex-col h-full">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex gap-4 transition-colors shrink-0">
                        <Search className="text-gray-500" />
                        <input
                            type="text"
                            placeholder="Buscar O.S..."
                            className="bg-transparent outline-none text-gray-900 dark:text-white w-full font-bold"
                            value={listSearch}
                            onChange={(e) => setListSearch(e.target.value)}
                        />
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20">
                        {orders.filter(o =>
                            o.customerName.toLowerCase().includes(listSearch.toLowerCase()) ||
                            o.id.toLowerCase().includes(listSearch.toLowerCase())
                        ).length === 0 ? (
                            <div className="text-center py-12 text-gray-500 italic text-sm">Nenhuma O.S. encontrada.</div>
                        ) : (
                            orders.filter(o =>
                                o.customerName.toLowerCase().includes(listSearch.toLowerCase()) ||
                                o.id.toLowerCase().includes(listSearch.toLowerCase())
                            ).map(order => (
                                <div key={order.id} className="bg-gray-50 dark:bg-black/20 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-colors relative group">
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-black text-xs text-gray-400 uppercase tracking-widest">OS #{order.id.slice(0, 8).toUpperCase()}</span>
                                                <span className="text-[10px] text-gray-400">• {new Date(order.date).toLocaleDateString()}</span>
                                            </div>
                                            <h4 className="text-lg font-bold text-gray-900 dark:text-white mt-1">{order.customerName}</h4>
                                        </div>
                                        <button onClick={() => generatePDF(order)} className="text-gray-400 hover:text-red-600 transition-colors p-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                                            <FileText size={18} />
                                        </button>
                                    </div>

                                    <div className="flex flex-col gap-2 mb-4">
                                        <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                                            <Bike size={14} />
                                            <span className="font-medium">{order.bikeModel} {order.bikePlate && `- ${order.bikePlate}`}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                                            <User size={14} />
                                            <span>Mecânico: {order.mechanic}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700/50">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-gray-400 uppercase">Total Geral</span>
                                            <span className="text-xl font-black text-gray-900 dark:text-white">R$ {order.totalValue.toFixed(2)}</span>
                                        </div>
                                        {/* Status Badge can go here if reinstated */}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ServiceOrders;
