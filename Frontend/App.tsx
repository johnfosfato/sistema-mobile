import React, { useState } from 'react';
import { TabType } from './types';
import TopBar from './components/TopBar';
import Login from './components/Login';
import Dashboard from './tabs/Dashboard';
import AddInventory from './tabs/AddInventory';
import InventoryManager from './tabs/InventoryManager';
import Sales from './tabs/Sales';
import Maintenance from './tabs/Maintenance';
import History from './tabs/History';
import Quotes from './tabs/Quotes';
import Expenses from './tabs/Expenses';
import Customers from './tabs/Customers';
import Scheduling from './tabs/Scheduling';
import ServiceOrders from './tabs/ServiceOrders';
import ServiceCatalog from './tabs/ServiceCatalog';
import Notification, { NotificationType } from './components/Notification';
import { ThemeProvider } from './components/ThemeContext';

const App: React.FC = () => {
  // Session Persistence Logic
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('mobile_user');
    return saved ? JSON.parse(saved) : { name: '', role: '' };
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem('mobile_user');
  });

  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  // Notification State
  const [notification, setNotification] = useState<{ message: string; type: NotificationType } | null>(null);

  const showNotification = (message: string, type: NotificationType = 'success') => {
    setNotification({ message, type });
  };

  const handleLogin = (username: string, role: string) => {
    const userData = { name: username, role };
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('mobile_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser({ name: '', role: '' });
    localStorage.removeItem('mobile_user');
  };

  const renderTab = () => {
    // Inject showNotification prop to components that need it
    const commonProps = { showNotification };

    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'customers': return <Customers {...commonProps} />;
      case 'scheduling': return <Scheduling {...commonProps} />;
      case 'add-inventory': return <AddInventory {...commonProps} />;
      case 'inventory-manager': return <InventoryManager {...commonProps} />;
      case 'sales': return <Sales user={user} {...commonProps} />;
      case 'service-orders': return <ServiceOrders user={user} {...commonProps} />;
      case 'service-catalog': return <ServiceCatalog {...commonProps} />;
      case 'maintenance': return <Maintenance user={user} {...commonProps} />;
      case 'history': return <History />;
      case 'quotes': return <Quotes {...commonProps} />;
      case 'expenses': return <Expenses {...commonProps} />;
      default: return <Dashboard />;
    }
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <ThemeProvider>
      <div className="flex flex-col h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-gray-100 font-sans selection:bg-red-500/30 overflow-hidden">
        <TopBar activeTab={activeTab} setActiveTab={setActiveTab} user={user} onLogout={handleLogout} />
        <main className="flex-1 pt-20 md:pt-16 h-full overflow-y-auto transition-all duration-300 ease-in-out relative">
          {notification && (
            <Notification
              message={notification.message}
              type={notification.type}
              onClose={() => setNotification(null)}
            />
          )}
          <div className="container mx-auto pb-12">
            {renderTab()}
          </div>
        </main>
      </div>
    </ThemeProvider>
  );
};

export default App;
