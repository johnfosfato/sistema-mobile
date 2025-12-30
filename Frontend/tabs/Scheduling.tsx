import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Clock, User, Phone, CheckCircle, XCircle, AlertCircle, Trash2, Edit2, Bike, Search } from 'lucide-react';
import { api } from '../services/api';
import { Appointment, Customer, ServiceCatalogItem } from '../types';

const Scheduling: React.FC = () => {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [catalog, setCatalog] = useState<ServiceCatalogItem[]>([]);

    // Form State
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formData, setFormData] = useState({
        customerName: '',
        phone: '',
        bikeModel: '',
        date: '',
        time: '',
        notes: ''
    });

    // Customer Search for Autocomplete
    const [customerQuery, setCustomerQuery] = useState('');
    const [showCustomerResults, setShowCustomerResults] = useState(false);

    // Service Search State
    const [serviceSearch, setServiceSearch] = useState('');
    const [showServiceResults, setShowServiceResults] = useState(false);

    const loadData = async () => {
        try {
            const [apptData, custData, catData] = await Promise.all([
                api.getAppointments(),
                api.getCustomers(),
                api.getServiceCatalog()
            ]);
            setAppointments(apptData);
            setCustomers(custData);
            setCatalog(catData);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(customerQuery.toLowerCase()) ||
        c.phone.includes(customerQuery)
    );

    const handleSelectCustomer = (customer: Customer) => {
        setFormData(prev => ({
            ...prev,
            customerName: customer.name,
            phone: customer.phone,
            bikeModel: customer.bikes[0]?.model || ''
        }));
        setCustomerQuery(customer.name);
        setShowCustomerResults(false);
    };

    // Service Catalog Filter
    const filteredCatalog = serviceSearch.length > 0 ? catalog.filter(s =>
        s.name.toLowerCase().includes(serviceSearch.toLowerCase())
    ) : [];

    const handleSelectService = (service: ServiceCatalogItem) => {
        const parts = [
            service.name,
            service.category ? service.category.toUpperCase() : '',
            service.compatibleModels ? service.compatibleModels.join(', ') : '',
            service.years
        ].filter(Boolean).join(' - ');

        setFormData(prev => ({
            ...prev,
            notes: parts
        }));
        setServiceSearch('');
        setShowServiceResults(false);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.customerName || !formData.date || !formData.time) return alert('Preencha os campos obrigatórios');

        const newAppt: any = {
            ...formData,
            status: 'pending'
        };

        try {
            await api.createAppointment(newAppt);
            await loadData(); // Reload from server

            setIsFormOpen(false);
            setFormData({ customerName: '', phone: '', bikeModel: '', date: '', time: '', notes: '' });
            setCustomerQuery('');
            alert('Agendamento criado com sucesso!');
        } catch (error) {
            console.error(error);
            alert('Erro ao criar agendamento.');
        }
    };

    const updateStatus = async (id: string, status: Appointment['status']) => {
        try {
            await api.updateAppointment(id, { status });
            await loadData();
        } catch (error) {
            console.error(error);
            alert('Erro ao atualizar status.');
        }
    };

    const deleteAppointment = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir?')) return;
        try {
            await api.deleteAppointment(id);
            await loadData();
        } catch (error) {
            console.error(error);
            alert('Erro ao excluir.');
        }
    };

    // Sort: pending/confirmed first, then by date/time
    const sortedAppointments = [...appointments].sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateA.getTime() - dateB.getTime();
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
            case 'completed': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
            case 'cancelled': return 'text-red-500 bg-red-500/10 border-red-500/20';
            default: return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'confirmed': return 'Confirmado';
            case 'completed': return 'Concluído';
            case 'cancelled': return 'Cancelado';
            default: return 'Pendente';
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-50 dark:bg-black overflow-hidden relative">
            <header className="px-6 py-4 shrink-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center z-10 transition-colors">
                <div>
                    <h2 className="text-xl font-black uppercase tracking-tighter text-gray-900 dark:text-white flex items-center gap-2">
                        <Calendar className="text-red-600" size={20} />
                        Agenda
                    </h2>
                </div>
                <button
                    onClick={() => setIsFormOpen(true)}
                    className="bg-red-600 text-white p-2 rounded-xl shadow-lg shadow-red-600/20 active:scale-90 transition-transform"
                >
                    <Plus size={24} />
                </button>
            </header>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">

                {/* Appointment Form Modal (Mobile Optimized) */}
                {isFormOpen && (
                    <div className="fixed inset-0 z-50 bg-white dark:bg-black flex flex-col animate-in slide-in-from-bottom">
                        <header className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-white dark:bg-black shrink-0">
                            <h3 className="text-xl font-black uppercase text-gray-900 dark:text-white flex items-center gap-2">
                                <Clock className="text-red-500" size={20} />
                                Novo Agendamento
                            </h3>
                            <button onClick={() => setIsFormOpen(false)} className="text-gray-400 p-2"><XCircle size={28} /></button>
                        </header>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            <div className="relative">
                                <label className="text-[10px] uppercase font-bold text-gray-400 tracking-widest block mb-2">Cliente</label>
                                <input
                                    type="text"
                                    value={customerQuery}
                                    onChange={e => {
                                        setCustomerQuery(e.target.value);
                                        setFormData(prev => ({ ...prev, customerName: e.target.value }));
                                        setShowCustomerResults(true);
                                    }}
                                    onFocus={() => setShowCustomerResults(true)}
                                    placeholder="Nome do Cliente"
                                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 text-gray-900 dark:text-white font-bold outline-none focus:ring-1 focus:ring-red-600 transition-colors"
                                />
                                {showCustomerResults && customerQuery && (
                                    <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl z-20 max-h-40 overflow-y-auto shadow-2xl">
                                        {filteredCustomers.map(c => (
                                            <button
                                                key={c.id}
                                                type="button"
                                                onClick={() => handleSelectCustomer(c)}
                                                className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 last:border-none"
                                            >
                                                <span className="font-bold block">{c.name}</span>
                                                <span className="text-xs text-gray-400">{c.phone}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] uppercase font-bold text-gray-400 tracking-widest block mb-2">Data</label>
                                    <input
                                        type="date"
                                        value={formData.date}
                                        onChange={e => setFormData(prev => ({ ...prev, date: e.target.value }))}
                                        className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-3 text-gray-900 dark:text-white font-bold outline-none focus:ring-1 focus:ring-red-600 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] uppercase font-bold text-gray-400 tracking-widest block mb-2">Hora</label>
                                    <input
                                        type="time"
                                        value={formData.time}
                                        onChange={e => setFormData(prev => ({ ...prev, time: e.target.value }))}
                                        className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-3 text-gray-900 dark:text-white font-bold outline-none focus:ring-1 focus:ring-red-600 text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] uppercase font-bold text-gray-400 tracking-widest block mb-2">Moto</label>
                                <input
                                    type="text"
                                    value={formData.bikeModel}
                                    onChange={e => setFormData(prev => ({ ...prev, bikeModel: e.target.value }))}
                                    placeholder="Ex: Titan 160"
                                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 text-gray-900 dark:text-white font-bold outline-none focus:ring-1 focus:ring-red-600 transition-colors"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] uppercase font-bold text-gray-400 tracking-widest block mb-2">Serviço (Catálogo)</label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-3.5 text-gray-400" size={16} />
                                    <input
                                        type="text"
                                        placeholder="Buscar serviço..."
                                        value={serviceSearch}
                                        onChange={(e) => {
                                            setServiceSearch(e.target.value);
                                            setShowServiceResults(true);
                                        }}
                                        onFocus={() => setShowServiceResults(true)}
                                        className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl pl-10 pr-4 py-3 text-gray-900 dark:text-white text-sm font-bold outline-none focus:ring-1 focus:ring-red-600 transition-colors"
                                    />
                                    {showServiceResults && serviceSearch.length > 0 && (
                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl z-20 max-h-40 overflow-y-auto shadow-xl">
                                            {filteredCatalog.map(service => (
                                                <button
                                                    key={service.id}
                                                    type="button"
                                                    onClick={() => handleSelectService(service)}
                                                    className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-none"
                                                >
                                                    <span className="block font-bold text-gray-900 dark:text-white text-xs">{service.name}</span>
                                                    <span className="text-[10px] text-gray-400">{service.category}</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] uppercase font-bold text-gray-400 tracking-widest block mb-2">Observações / WhatsApp</label>
                                <input
                                    type="text"
                                    value={formData.phone}
                                    onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                                    placeholder="WhatsApp (00) 00000-0000"
                                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-3 text-gray-900 dark:text-white font-bold mb-3 outline-none text-sm"
                                />
                                <textarea
                                    rows={3}
                                    value={formData.notes}
                                    onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                                    placeholder="Detalhes do serviço..."
                                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-3 text-gray-900 dark:text-white text-sm outline-none resize-none"
                                />
                            </div>
                        </div>

                        <div className="p-4 bg-white dark:bg-black border-t border-gray-100 dark:border-gray-800 shrink-0">
                            <button
                                onClick={handleSave}
                                className="w-full bg-red-600 text-white font-black py-4 rounded-xl shadow-lg shadow-red-600/20 uppercase tracking-widest text-sm flex justify-center items-center gap-2"
                            >
                                <CheckCircle size={20} /> Agendar
                            </button>
                        </div>
                    </div>
                )}

                {/* Timeline List View */}
                <div className="space-y-4 pb-20">
                    {sortedAppointments.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 opacity-50 space-y-4">
                            <Calendar size={48} className="text-gray-300" />
                            <p className="text-sm font-bold text-gray-400">Agenda vazia.</p>
                        </div>
                    ) : (
                        sortedAppointments.map((app, index) => {
                            // Optional: Date divider if needed, but keeping simple for now
                            const isToday = new Date(app.date).toDateString() === new Date().toDateString();

                            return (
                                <div key={app.id} className="relative pl-4 border-l-2 border-gray-100 dark:border-gray-800 ml-2">
                                    {/* Time Bubble */}
                                    <div className={`absolute -left-[9px] top-4 w-4 h-4 rounded-full border-2 bg-white dark:bg-black ${app.status === 'confirmed' ? 'border-emerald-500' :
                                        app.status === 'completed' ? 'border-blue-500' :
                                            app.status === 'cancelled' ? 'border-red-500' : 'border-yellow-500'
                                        }`}></div>

                                    <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h4 className="font-bold text-gray-900 dark:text-white text-base">{app.customerName}</h4>
                                                <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                                    <span className="font-mono font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">{app.time}</span>
                                                    <span>•</span>
                                                    <span>{new Date(app.date).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })}</span>
                                                </div>
                                            </div>
                                            <span className={`text-[10px] font-black uppercase px-2 py-1 rounded border ${getStatusColor(app.status)}`}>
                                                {getStatusLabel(app.status)}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 mb-3">
                                            <Bike size={14} className="text-gray-400" />
                                            <span className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">{app.bikeModel || 'Moto não inf.'}</span>
                                            {app.phone && <span className="text-[10px] text-gray-400 ml-2 border-l border-gray-200 pl-2">{app.phone}</span>}
                                        </div>

                                        {app.notes && (
                                            <p className="text-xs text-gray-500 italic bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg mb-3">
                                                "{app.notes}"
                                            </p>
                                        )}

                                        {/* Actions */}
                                        <div className="flex justify-end gap-2 pt-2 border-t border-gray-50 dark:border-gray-800">
                                            {app.status === 'pending' && (
                                                <button onClick={() => updateStatus(app.id, 'confirmed')} className="flex-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 py-2 rounded-lg text-[10px] font-black uppercase flex justify-center items-center gap-1">
                                                    <CheckCircle size={12} /> Confirmar
                                                </button>
                                            )}
                                            {app.status === 'confirmed' && (
                                                <button onClick={() => updateStatus(app.id, 'completed')} className="flex-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 py-2 rounded-lg text-[10px] font-black uppercase flex justify-center items-center gap-1">
                                                    <CheckCircle size={12} /> Concluir
                                                </button>
                                            )}
                                            {(app.status === 'pending' || app.status === 'confirmed') && (
                                                <button onClick={() => updateStatus(app.id, 'cancelled')} className="px-3 bg-gray-50 dark:bg-gray-800 text-gray-400 py-2 rounded-lg hover:bg-red-50 hover:text-red-500 transition-colors">
                                                    <XCircle size={16} />
                                                </button>
                                            )}
                                            <button onClick={() => deleteAppointment(app.id)} className="px-3 text-gray-300 hover:text-red-500 transition-colors">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default Scheduling;
