import React, { useState } from 'react';
import {
    LayoutDashboard,
    Users,
    ShoppingCart,
    Wrench,
    FileText,
    PackagePlus,
    Boxes,
    History,
    Calendar,
    LogOut,
    Receipt,
    Sun,
    Moon,
    Tag,
    ChevronDown,
    FolderPen,
    Briefcase,
    Menu,
    X
} from 'lucide-react';
import { TabType } from '../types';
import logo from '../assets/Logo.png';
import { useTheme } from './ThemeContext';

interface TopBarProps {
    activeTab: TabType;
    setActiveTab: (tab: TabType) => void;
    user: { name: string; role: string };
    onLogout: () => void;
}

// Define structure for Navigation Items and Groups
type NavItem = {
    id: TabType;
    label: string;
    icon: React.ElementType;
};

type NavGroup = {
    label: string;
    icon: React.ElementType;
    items: NavItem[];
};

type NavEntry = NavItem | NavGroup;

const TopBar: React.FC<TopBarProps> = ({ activeTab, setActiveTab, user, onLogout }) => {
    const { theme, toggleTheme } = useTheme();
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Grouped Navigation Logic
    const navigationConfig: NavEntry[] = [
        // Dashboard - Standalone
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },

        // Cadastros Group
        {
            label: 'Cadastros',
            icon: FolderPen,
            items: [
                { id: 'customers', label: 'Clientes', icon: Users },
                { id: 'service-catalog', label: 'Tabela de Preços', icon: Tag },
            ]
        },

        // Estoque Group
        {
            label: 'Estoque',
            icon: Boxes,
            items: [
                { id: 'inventory-manager', label: 'Gerenciar Estoque', icon: Boxes },
                { id: 'add-inventory', label: 'Adicionar Estoque', icon: PackagePlus },
            ]
        },

        // Vendas e Serviços Group (Operational)
        {
            label: 'Vendas e Serviços',
            icon: ShoppingCart, // or Briefcase
            items: [
                { id: 'sales', label: 'Vendas', icon: ShoppingCart },
                { id: 'maintenance', label: 'Mão de Obra', icon: Wrench },
                { id: 'service-orders', label: 'Ordens de Serviço', icon: Receipt },
                { id: 'quotes', label: 'Orçamentos', icon: FileText },
                { id: 'scheduling', label: 'Agenda', icon: Calendar },
            ]
        },

        // Financeiro Group
        {
            label: 'Financeiro',
            icon: Briefcase,
            items: [
                { id: 'history', label: 'Histórico', icon: History },
                { id: 'expenses', label: 'Saídas', icon: LogOut },
            ]
        }
    ];

    const handleGroupClick = (label: string) => {
        setOpenDropdown(openDropdown === label ? null : label);
    };

    const handleItemClick = (id: TabType) => {
        setActiveTab(id);
        setOpenDropdown(null);
    };

    // Check if a group contains the active tab
    const isGroupActive = (group: NavGroup) => {
        return group.items.some(item => item.id === activeTab);
    };

    return (
        <>
            <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white dark:bg-black border-b border-gray-200 dark:border-gray-900 flex items-center px-4 justify-between transition-colors duration-300 shadow-sm">
                {/* Logo */}
                <div className="flex-shrink-0 mr-6 flex items-center">
                    <img src={logo} alt="Logo" className="h-10 w-auto object-contain" />
                </div>

                {/* Navigation Groups */}
                <nav className="hidden md:flex flex-1 items-center gap-2 overflow-visible">
                    {navigationConfig.map((entry, index) => {
                        // Handle Standalone Item
                        if ('id' in entry) {
                            const isActive = activeTab === entry.id;
                            return (
                                <button
                                    key={entry.id}
                                    onClick={() => handleItemClick(entry.id as TabType)}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 whitespace-nowrap ${isActive
                                        ? 'bg-red-600 text-white shadow-md shadow-red-900/20'
                                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900 hover:text-gray-900 dark:hover:text-white'
                                        }`}
                                >
                                    <entry.icon size={20} className={isActive ? 'text-white' : 'text-gray-500 dark:text-gray-500'} />
                                    <span className={`text-base font-medium ${isActive ? 'font-bold' : ''}`}>{entry.label}</span>
                                </button>
                            );
                        }

                        // Handle Group
                        const isActive = isGroupActive(entry);
                        const isOpen = openDropdown === entry.label;

                        return (
                            <div key={entry.label} className="relative group">
                                <button
                                    onClick={() => handleGroupClick(entry.label)}
                                    // Optional: Open on hover as well for desktop convenience
                                    onMouseEnter={() => setOpenDropdown(entry.label)}
                                    // onMouseLeave={() => setOpenDropdown(null)} // Not strictly closing on leave of button, need to handle container leave
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 whitespace-nowrap ${isActive
                                        ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900 hover:text-gray-900 dark:hover:text-white'
                                        }`}
                                >
                                    <entry.icon size={20} className={isActive ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-500'} />
                                    <span className={`text-base font-medium ${isActive ? 'font-bold' : ''}`}>{entry.label}</span>
                                    <ChevronDown size={16} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                                </button>

                                {/* Dropdown Menu */}
                                {isOpen && (
                                    <div
                                        className="absolute top-full left-0 mt-2 w-56 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-100 dark:border-gray-800 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50"
                                        onMouseLeave={() => setOpenDropdown(null)}
                                    >
                                        <div className="p-1">
                                            {entry.items.map(subItem => {
                                                const isSubActive = activeTab === subItem.id;
                                                return (
                                                    <button
                                                        key={subItem.id}
                                                        onClick={() => handleItemClick(subItem.id as TabType)}
                                                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${isSubActive
                                                            ? 'bg-red-600 text-white shadow-sm'
                                                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                                                            }`}
                                                    >
                                                        <subItem.icon size={18} className={isSubActive ? 'text-white' : 'text-gray-400'} />
                                                        <span className="text-base font-medium">{subItem.label}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </nav>

                {/* Right Actions */}
                <div className="flex-shrink-0 flex items-center gap-3 ml-4 pl-4 border-l border-gray-200 dark:border-gray-800">
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-lg bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
                    >
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>

                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center font-bold text-white text-base">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="hidden md:block text-right">
                            <p className="text-base font-bold text-gray-900 dark:text-white leading-tight truncate max-w-[120px]">{user.name}</p>
                            <p className="text-xs text-gray-500 capitalize leading-tight">{user.role}</p>
                        </div>
                        <button
                            onClick={onLogout}
                            className="text-gray-500 hover:text-red-500 dark:hover:text-white transition-colors hidden md:block"
                            title="Sair"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        className="md:hidden p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </header>
            {/* Mobile Menu Overlay */}
            {
                isMobileMenuOpen && (
                    <div className="fixed top-16 left-0 right-0 bottom-0 bg-white dark:bg-black border-t border-gray-200 dark:border-gray-800 p-4 flex flex-col gap-2 overflow-y-auto md:hidden z-50 animate-in fade-in slide-in-from-top-4 duration-200">
                        <div className="flex flex-col gap-4 pb-20">
                            {navigationConfig.map((entry, index) => (
                                <div key={index}>
                                    {'id' in entry ? (
                                        <button
                                            onClick={() => { handleItemClick(entry.id as TabType); setIsMobileMenuOpen(false); }}
                                            className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all duration-200 ${activeTab === entry.id
                                                ? 'bg-red-600 text-white shadow-lg shadow-red-900/20'
                                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900'
                                                }`}
                                        >
                                            <entry.icon size={24} className={activeTab === entry.id ? 'text-white' : 'text-gray-500'} />
                                            <span className="text-lg font-medium">{entry.label}</span>
                                        </button>
                                    ) : (
                                        <div className="space-y-1">
                                            <p className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-widest">{entry.label}</p>
                                            {entry.items.map(subItem => (
                                                <button
                                                    key={subItem.id}
                                                    onClick={() => { handleItemClick(subItem.id as TabType); setIsMobileMenuOpen(false); }}
                                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === subItem.id
                                                        ? 'bg-red-600 text-white shadow-lg shadow-red-900/20'
                                                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900'
                                                        }`}
                                                >
                                                    <subItem.icon size={22} className={activeTab === subItem.id ? 'text-white' : 'text-gray-500'} />
                                                    <span className="text-base font-medium">{subItem.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}

                            <div className="pt-6 mt-2 border-t border-gray-100 dark:border-gray-800">
                                <button
                                    onClick={onLogout}
                                    className="w-full flex items-center gap-3 px-4 py-4 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10"
                                >
                                    <LogOut size={24} />
                                    <span className="text-lg font-medium">Sair do Sistema</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </>
    );
};

export default TopBar;
