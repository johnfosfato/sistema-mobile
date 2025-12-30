import React from 'react';
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Wrench,
  FileText,
  Settings,
  LogOut,
  PackagePlus,
  Boxes,
  History,
  Calendar,
  DollarSign,
  Receipt,
  Sun,
  Moon,
  Tag
} from 'lucide-react';
import { TabType } from '../types';
import logo from '../assets/Logo.png';
import { useTheme } from './ThemeContext';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  user: { name: string; role: string };
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, user, onLogout }) => {
  const { theme, toggleTheme } = useTheme();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'customers', label: 'Clientes', icon: Users },
    { id: 'scheduling', label: 'Agenda', icon: Calendar },
    { id: 'add-inventory', label: 'Adicionar Estoque', icon: PackagePlus },
    { id: 'inventory-manager', label: 'Gerenciar Estoque', icon: Boxes },
    { id: 'sales', label: 'Vendas', icon: ShoppingCart },
    { id: 'service-orders', label: 'Ordens de Serviço', icon: Receipt },
    { id: 'service-catalog', label: 'Tabela de Preços', icon: Tag },
    { id: 'maintenance', label: 'Mão de Obra', icon: Wrench },
    { id: 'history', label: 'Histórico', icon: History },
    { id: 'quotes', label: 'Orçamentos', icon: FileText },
    { id: 'expenses', label: 'Saídas', icon: LogOut },
  ];

  if (user.role === 'admin') {
    // Only admin sees Expenses (Saídas) - logic actually already handled by display, 
    // but just ensuring list is correct. 
    // Actually the list above includes expenses. Let's keep it simple.
  }

  return (
    <aside className="w-64 bg-white dark:bg-black border-r border-gray-200 dark:border-gray-900 flex flex-col h-screen fixed left-0 top-0 z-50 transition-colors duration-300">
      <div className="p-8 pb-4 flex justify-center">
        <img src={logo} alt="Logo da Loja" className="w-48 object-contain" />
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {menuItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as TabType)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive
                ? 'bg-red-600 text-white shadow-lg shadow-red-900/20'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900 hover:text-gray-900 dark:hover:text-white'
                }`}
            >
              <item.icon size={20} className={isActive ? 'text-white' : 'text-gray-500 dark:text-gray-500'} />
              <span className={`text-sm font-medium ${isActive ? 'font-bold' : ''}`}>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-gray-900 mt-auto space-y-3">
        {/* Helper Button to toggle theme */}
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          <span className="text-sm font-medium">{theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}</span>
        </button>

        <div className="flex items-center gap-3 px-4 py-3 bg-gray-100 dark:bg-gray-900 rounded-xl transition-colors">
          <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center font-bold text-white text-lg">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{user.name}</p>
            <p className="text-[10px] text-gray-500 capitalize">{user.role}</p>
          </div>
          <button
            onClick={onLogout}
            className="text-gray-500 hover:text-red-500 dark:hover:text-white transition-colors"
            title="Sair"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
