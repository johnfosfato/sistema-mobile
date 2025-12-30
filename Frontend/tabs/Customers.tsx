
import React, { useState, useEffect, useMemo } from 'react';
import { Users, Search, Plus, Phone, MapPin, Bike, Trash2, Edit, X, Save, FileText, CheckCircle2, User, CreditCard } from 'lucide-react';
import { api } from '../services/api';
import { Customer, ServiceOrder, Sale, MaintenanceService } from '../types';

interface CustomersProps {
    showNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const Customers: React.FC<CustomersProps> = ({ showNotification }) => {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

    // History Modal
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
    const [selectedCustomerHistory, setSelectedCustomerHistory] = useState<Customer | null>(null);

    // Unified History Type
    type HistoryItem = (ServiceOrder | Sale | MaintenanceService) & { type: 'service-order' | 'product' | 'service' };
    const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);

    const [loadingHistory, setLoadingHistory] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        address: '',
        bikes: [{ model: '', plate: '', year: '' }]
    });

    const loadCustomers = async () => {
        try {
            const data = await api.getCustomers();
            setCustomers(data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        loadCustomers();
    }, []);

    const filteredCustomers = useMemo(() => {
        return customers.filter(c =>
            c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.phone.includes(searchTerm) ||
            (c.bikes && c.bikes.some(b => b.plate.toLowerCase().includes(searchTerm.toLowerCase()) || b.model.toLowerCase().includes(searchTerm.toLowerCase())))
        );
    }, [customers, searchTerm]);

    const handleOpenModal = (customer?: Customer) => {
        if (customer) {
            setEditingCustomer(customer);
            setFormData({
                name: customer.name,
                phone: customer.phone,
                address: customer.address || '',
                bikes: customer.bikes.length > 0 ? customer.bikes : [{ model: '', plate: '', year: '' }]
            });
        } else {
            setEditingCustomer(null);
            setFormData({
                name: '',
                phone: '',
                address: '',
                bikes: [{ model: '', plate: '', year: '' }]
            });
        }
        setIsModalOpen(true);
    };

    const handleOpenHistory = async (customer: Customer) => {
        setSelectedCustomerHistory(customer);
        setLoadingHistory(true);
        setIsHistoryModalOpen(true);
        try {
            // Fetch all types of records
            const [sales, maintenance, serviceOrders] = await Promise.all([
                api.getSales(),
                api.getMaintenanceServices(),
                api.getServiceOrders()
            ]);

            // Filter by customer name (since IDs might not link perfectly in this mvp structure, using name is safer for now but ID is better)
            // Assuming customer.id matches or customer.name matches. Let's try to match loosely to be safe.
            const customerNameLower = customer.name.toLowerCase();

            const customerSales = sales.filter(s => s.customerName.toLowerCase().includes(customerNameLower)).map(s => ({ ...s, type: 'product' as const }));
            const customerMaintenance = maintenance.filter(m => m.customerName.toLowerCase().includes(customerNameLower)).map(m => ({ ...m, type: 'service' as const }));
            const customerOrdens = serviceOrders.filter(o => o.customerId === customer.id || o.customerName.toLowerCase().includes(customerNameLower)).map(o => ({ ...o, type: 'service-order' as const }));

            // Merge and Sort by Date Descending
            const allHistory = [...customerSales, ...customerMaintenance, ...customerOrdens].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

            // @ts-ignore
            setHistoryItems(allHistory);
        } catch (err) {
            console.error(err);
            showNotification('Erro ao carregar histórico.', 'error');
        } finally {
            setLoadingHistory(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Filter out empty bikes
        const validBikes = formData.bikes.filter(b => b.model.trim() !== '');

        try {
            if (editingCustomer) {
                await api.updateCustomer(editingCustomer.id, {
                    ...formData,
                    bikes: validBikes
                });
                showNotification('Cliente atualizado com sucesso!', 'success');
            } else {
                await api.createCustomer({
                    ...formData,
                    bikes: validBikes
                });
                showNotification('Cliente cadastrado com sucesso!', 'success');
            }
            loadCustomers();
            setIsModalOpen(false);
        } catch (error) {
            console.error(error);
            showNotification('Erro ao salvar cliente.', 'error');
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Tem certeza que deseja excluir este cliente?')) {
            try {
                await api.deleteCustomer(id);
                showNotification('Cliente removido.', 'success');
                loadCustomers();
            } catch (error) {
                console.error(error);
                showNotification('Erro ao remover cliente.', 'error');
            }
        }
    };

    const addBikeField = () => {
        setFormData({ ...formData, bikes: [...formData.bikes, { model: '', plate: '', year: '' }] });
    };

    const removeBikeField = (index: number) => {
        const newBikes = formData.bikes.filter((_, i) => i !== index);
        setFormData({ ...formData, bikes: newBikes });
    };

    const updateBikeField = (index: number, field: 'model' | 'plate' | 'year', value: string) => {
        const newBikes = [...formData.bikes];
        // @ts-ignore
        newBikes[index] = { ...newBikes[index], [field]: value };
        setFormData({ ...formData, bikes: newBikes });
    };

    const formatWhatsAppLink = (phone: string) => {
        const cleanPhone = phone.replace(/\D/g, '');
        return `https://wa.me/55${cleanPhone}`;
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
    };

    return (
        <div className="space-y-8 p-6">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-black uppercase tracking-tighter flex items-center gap-3">
                        <div className="bg-red-600 p-2 rounded-xl">
                            <Users className="text-white w-6 h-6" />
                        </div>
                        <span className="text-gray-900 dark:text-white transition-colors">Clientes</span>
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 transition-colors">Gerencie sua base de clientes e histórico</p>
                </div>

                <button
                    onClick={() => handleOpenModal()}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-red-900/20"
                >
                    <Plus size={20} />
                    Novo Cliente
                </button>
            </header>

            {/* Search Bar */}
            <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200 dark:border-gray-800 flex items-center gap-4 shadow-sm dark:shadow-none transition-colors">
                <Search className="text-gray-500" />
                <input
                    type="text"
                    placeholder="Buscar por nome, telefone, placa ou modelo..."
                    className="bg-transparent border-none focus:ring-0 text-gray-900 dark:text-white w-full placeholder-gray-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Customers List - Mobile Cards */}
            <div className="grid grid-cols-1 gap-4">
                {filteredCustomers.length === 0 ? (
                    <div className="text-center py-12 text-gray-500 dark:text-gray-600 italic border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
                        Nenhum cliente encontrado.
                    </div>
                ) : filteredCustomers.map(customer => (
                    <div key={customer.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm space-y-4">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-lg font-bold text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30">
                                    {customer.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div className="text-gray-900 dark:text-white font-bold text-lg leading-tight">{customer.name}</div>
                                    <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                        <CheckCircle2 size={12} className="text-green-500" />
                                        Cliente desde {(customer.dateAdded) ? new Date(customer.dateAdded).toLocaleDateString() : '-'}
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleOpenModal(customer)}
                                    className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-600 dark:text-gray-300"
                                >
                                    <Edit size={18} />
                                </button>
                                <button
                                    onClick={() => handleDelete(customer.id)}
                                    className="p-2 bg-red-50 dark:bg-red-900/20 rounded-lg text-red-500"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 border-t border-b border-gray-100 dark:border-gray-800 py-3">
                            <div>
                                <label className="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 mb-1 block">Contato</label>
                                <a
                                    href={formatWhatsAppLink(customer.phone)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 text-sm text-gray-900 dark:text-white font-medium hover:text-green-500 transition-colors"
                                >
                                    <Phone size={14} className="text-green-500" />
                                    {customer.phone}
                                </a>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 mb-1 block">Veículos</label>
                                <div className="space-y-1">
                                    {customer.bikes && customer.bikes.length > 0 ? (
                                        <>
                                            <div className="flex items-center gap-1.5 text-sm font-medium text-gray-900 dark:text-white">
                                                <Bike size={14} className="text-red-500" />
                                                {customer.bikes[0].model}
                                            </div>
                                            {customer.bikes.length > 1 && (
                                                <span className="text-xs text-gray-500 pl-5">
                                                    + {customer.bikes.length - 1} outros
                                                </span>
                                            )}
                                        </>
                                    ) : (
                                        <span className="text-xs text-gray-400 italic">Nenhum</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={() => handleOpenHistory(customer)}
                            className="w-full py-3 bg-gray-50 dark:bg-gray-800 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center gap-2 transition-all active:scale-95"
                        >
                            <FileText size={16} className="text-blue-500" />
                            Ver Histórico Completo
                        </button>
                    </div>
                ))}
            </div>

            {/* Modal Form */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-fade-in relative transition-colors">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
                        >
                            <X size={24} />
                        </button>

                        <div className="p-6 border-b border-gray-200 dark:border-gray-800 transition-colors">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-gray-900 dark:text-white transition-colors">
                                {editingCustomer ? <Edit className="text-red-600" /> : <Users className="text-red-600" />}
                                {editingCustomer ? 'Editar Cliente' : 'Novo Cliente'}
                            </h3>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-2 transition-colors">Nome Completo</label>
                                    <input
                                        required
                                        type="text"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 focus:ring-1 focus:ring-red-600 outline-none text-gray-900 dark:text-white transition-colors"
                                        placeholder="Ex: João da Silva"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-2 transition-colors">Telefone / WhatsApp</label>
                                    <input
                                        required
                                        type="text"
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 focus:ring-1 focus:ring-red-600 outline-none text-gray-900 dark:text-white transition-colors"
                                        placeholder="Ex: (11) 99999-9999"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-2 transition-colors">Endereço</label>
                                <input
                                    type="text"
                                    value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 focus:ring-1 focus:ring-red-600 outline-none text-gray-900 dark:text-white transition-colors"
                                    placeholder="Rua, Número, Bairro, Cidade"
                                />
                            </div>

                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 transition-colors">Veículos</label>
                                    <button
                                        type="button"
                                        onClick={addBikeField}
                                        className="text-xs text-red-500 hover:text-red-400 font-bold flex items-center gap-1 transition-colors"
                                    >
                                        <Plus size={12} /> Adicionar Moto
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {formData.bikes.map((bike, index) => (
                                        <div key={index} className="flex gap-3">
                                            <input
                                                type="text"
                                                placeholder="Modelo (Ex: Titan 160)"
                                                value={bike.model}
                                                onChange={e => updateBikeField(index, 'model', e.target.value)}
                                                className="flex-1 bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 focus:ring-1 focus:ring-red-600 outline-none text-gray-900 dark:text-white text-sm transition-colors"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Ano"
                                                value={bike.year}
                                                onChange={e => updateBikeField(index, 'year', e.target.value)}
                                                className="w-20 bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 focus:ring-1 focus:ring-red-600 outline-none text-gray-900 dark:text-white text-sm text-center transition-colors"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Placa"
                                                value={bike.plate}
                                                onChange={e => updateBikeField(index, 'plate', e.target.value.toUpperCase())}
                                                className="w-28 bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-3 focus:ring-1 focus:ring-red-600 outline-none text-gray-900 dark:text-white text-sm font-mono uppercase transition-colors"
                                            />
                                            {formData.bikes.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeBikeField(index)}
                                                    className="p-3 text-gray-500 hover:text-red-500 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-xl transition-colors"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="border-t border-gray-200 dark:border-gray-800 pt-6 flex justify-end gap-3 transition-colors">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-6 py-3 rounded-xl bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-white font-medium hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-colors flex items-center gap-2"
                                >
                                    <Save size={18} />
                                    Salvar Cliente
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* History Modal */}
            {isHistoryModalOpen && selectedCustomerHistory && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl animate-fade-in relative transition-colors flex flex-col">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-black/40 flex justify-between items-center transition-colors">
                            <div>
                                <h3 className="text-xl font-bold flex items-center gap-2 text-gray-900 dark:text-white">
                                    <FileText className="text-blue-500" />
                                    Histórico de Serviços
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                    Cliente: <span className="font-bold text-gray-900 dark:text-white">{selectedCustomerHistory.name}</span>
                                </p>
                            </div>
                            <button
                                onClick={() => setIsHistoryModalOpen(false)}
                                className="text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1">
                            {loadingHistory ? (
                                <div className="text-center py-10">
                                    <p className="text-gray-500 animate-pulse">Carregando histórico...</p>
                                </div>
                            ) : historyItems.length === 0 ? (
                                <div className="text-center py-12 bg-gray-50 dark:bg-black/20 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
                                    <FileText size={48} className="mx-auto text-gray-300 dark:text-gray-700 mb-4" />
                                    <p className="text-gray-500 dark:text-gray-400">Nenhum registro encontrado para este cliente.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {historyItems.map((item, idx) => (
                                        <div key={`${item.id}-${idx}`} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 shadow-lg shadow-gray-200/50 dark:shadow-none transition-all hover:border-gray-300 dark:hover:border-gray-700">
                                            {/* Header: Date & Status/Type */}
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-[10px] uppercase font-black tracking-widest text-gray-400">
                                                        {new Date(item.date).toLocaleDateString()}
                                                    </span>
                                                    <span className={`text-xs font-bold px-2.5 py-1 rounded-lg w-fit ${item.type === 'service-order' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                                                        item.type === 'service' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                                            'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                                        }`}>
                                                        {item.type === 'service-order' ? 'Ordem de Serviço' :
                                                            item.type === 'service' ? 'Mão de Obra' : 'Venda de Balcão'}
                                                    </span>
                                                </div>
                                                <div className="text-right">
                                                    {item.status && (
                                                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border mb-1 block ${item.status === 'Concluído' ? 'border-green-200 text-green-600 dark:border-green-900 dark:text-green-500' :
                                                            'border-gray-200 text-gray-500 dark:border-gray-700 dark:text-gray-400'
                                                            }`}>
                                                            {item.status}
                                                        </span>
                                                    )}
                                                    <span className="text-xl font-black text-gray-900 dark:text-white">
                                                        {formatCurrency(item.type === 'product' ? (item as Sale).totalAmount : (item as any).totalValue)}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Main Title */}
                                            <div className="mb-4">
                                                <h4 className="font-bold text-gray-900 dark:text-white text-lg leading-tight">
                                                    {item.type === 'service' ? (item as MaintenanceService).serviceDescription :
                                                        item.type === 'service-order' ? (item as ServiceOrder).workDescription || 'Manutenção Geral' :
                                                            'Compra de Produtos'}
                                                </h4>
                                                {item.type === 'product' && (item as Sale).items && (
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        {(item as Sale).items.length} itens: {(item as Sale).items.map(i => {
                                                            // We assume sale items don't strictly have names attached in this view unless valid, 
                                                            // but usually we rely on current inventory lookup or it's just 'Item'. 
                                                            // In this simplified view, listing count is safer or we need inventory lookup map.
                                                            // Let's just say "X itens".
                                                            return null;
                                                        })}
                                                        <span className="italic">Ver detalhes na venda</span>
                                                    </p>
                                                )}
                                            </div>

                                            {/* Details Grid */}
                                            <div className="bg-gray-50 dark:bg-black/40 rounded-xl p-3 grid grid-cols-2 gap-y-4 gap-x-2">

                                                {/* Vehicle (if any) */}
                                                {(item as any).bikeModel && (
                                                    <div className="col-span-2 border-b border-gray-200 dark:border-gray-700 pb-2 mb-1">
                                                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                                                            <Bike size={14} className="text-gray-400" />
                                                            <span className="text-sm font-bold">{(item as any).bikeModel}</span>
                                                            <span className="text-xs text-gray-400 border border-gray-200 dark:border-gray-700 px-1 rounded uppercase">{(item as any).bikePlate}</span>
                                                        </div>
                                                    </div>
                                                )}

                                                <div>
                                                    <label className="text-[9px] uppercase font-black text-gray-400 block mb-0.5">Vendedor / Mecânico</label>
                                                    <div className="flex items-center gap-1.5 text-gray-900 dark:text-white font-bold text-sm">
                                                        <User size={12} className="text-red-500" />
                                                        {(item as any).mechanic || 'Sistema'}
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="text-[9px] uppercase font-black text-gray-400 block mb-0.5 text-right">Pagamento</label>
                                                    <div className="flex items-center justify-end gap-1.5 text-gray-900 dark:text-white font-bold text-sm">
                                                        <CreditCard size={12} className="text-gray-400" />
                                                        {(item as any).paymentMethod || '-'}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-black/40 flex justify-end transition-colors">
                            <button
                                onClick={() => setIsHistoryModalOpen(false)}
                                className="px-6 py-2 rounded-xl bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-white font-bold hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
                            >
                                Fechar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Customers;
