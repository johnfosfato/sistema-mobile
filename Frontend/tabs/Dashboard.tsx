
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { TrendingUp, Package, Wrench, AlertTriangle, TrendingDown } from 'lucide-react';
import { api } from '../services/api';
import { Sale, MaintenanceService, InventoryItem, Expense } from '../types';
import { useTheme } from '../components/ThemeContext';

const Dashboard: React.FC = () => {
  const { theme } = useTheme();

  const [inventory, setInventory] = React.useState<InventoryItem[]>([]);
  const [sales, setSales] = React.useState<Sale[]>([]);
  const [services, setServices] = React.useState<MaintenanceService[]>([]);
  const [expenses, setExpenses] = React.useState<Expense[]>([]);

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const [invData, salesData, servicesData, expensesData] = await Promise.all([
          api.getInventory(),
          api.getSales(),
          api.getMaintenanceServices(),
          api.getExpenses()
        ]);
        setInventory(invData);
        setSales(salesData);
        setServices(servicesData);
        setExpenses(expensesData);
      } catch (error) {
        console.error("Error loading dashboard data", error);
      }
    };
    loadData();
  }, []);

  const stats = useMemo(() => {
    // 1. Receita Direta de Vendas (Peças)
    const directSalesRevenue = sales.reduce((sum, s) => sum + s.totalAmount, 0);

    // 2. Receita de Peças dentro de Serviços
    const servicePartsRevenue = services.reduce((sum, s) => {
      // Se houver partsUsed, soma. Senão, assume que total - serviceValue é peça (fallback)
      if (s.partsUsed && s.partsUsed.length > 0) {
        return sum + s.partsUsed.reduce((pSum, p) => pSum + (p.priceAtSale * p.quantity), 0);
      }
      return sum + (s.totalValue - s.serviceValue);
    }, 0);

    const totalPartsRevenue = directSalesRevenue + servicePartsRevenue;

    // 3. Receita de Mão de Obra
    const totalLaborRevenue = services.reduce((sum, s) => sum + s.serviceValue, 0);

    // 4. Despesas
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    // 5. Lucro Líquido
    const totalRevenue = totalPartsRevenue + totalLaborRevenue;
    const netProfit = totalRevenue - totalExpenses;

    const lowStock = inventory.filter(i => i.currentStock <= i.criticalStock).length;

    return {
      totalPartsRevenue,
      totalLaborRevenue,
      totalExpenses,
      netProfit,
      lowStock
    };
  }, [sales, services, inventory, expenses]);

  const topItemsData = useMemo(() => {
    const itemMap = new Map<string, { name: string, count: number }>();
    sales.forEach(sale => {
      if (sale.items) {
        sale.items.forEach(item => {
          const invItem = inventory.find(i => i.id === item.itemId);
          if (invItem) {
            const current = itemMap.get(item.itemId) || { name: invItem.name, count: 0 };
            itemMap.set(item.itemId, { ...current, count: current.count + item.quantity });
          }
        });
      }
    });
    // Add items from services too if needed, but currently logic was sales-only. 
    // Let's keep consistency with original logic but strict check for items existence.
    return Array.from(itemMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [sales, inventory]);

  const revenueSourceData = [
    { name: 'Peças', value: stats.totalPartsRevenue },
    { name: 'Mão de Obra', value: stats.totalLaborRevenue },
  ];

  const COLORS = ['#ef4444', '#ffffff'];

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-black overflow-y-auto pb-20">
      <header className="px-6 py-6 shrink-0">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-1">Visão Geral</h2>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Resumo financeiro da oficina.</p>
      </header>

      <div className="px-4 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Card 1: Venda de Peças */}
          <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between h-32">
            <div className="bg-blue-50 dark:bg-blue-900/20 w-10 h-10 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 mb-2">
              <Package size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Peças</p>
              <p className="text-lg font-black text-gray-900 dark:text-white truncate">{formatCurrency(stats.totalPartsRevenue)}</p>
            </div>
          </div>

          {/* Card 2: Mão de Obra */}
          <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between h-32">
            <div className="bg-amber-50 dark:bg-amber-900/20 w-10 h-10 rounded-xl flex items-center justify-center text-amber-600 dark:text-amber-400 mb-2">
              <Wrench size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Serviços</p>
              <p className="text-lg font-black text-gray-900 dark:text-white truncate">{formatCurrency(stats.totalLaborRevenue)}</p>
            </div>
          </div>

          {/* Card 3: Saídas */}
          <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between h-32">
            <div className="bg-red-50 dark:bg-red-900/20 w-10 h-10 rounded-xl flex items-center justify-center text-red-600 dark:text-red-400 mb-2">
              <TrendingDown size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Despesas</p>
              <p className="text-lg font-black text-gray-900 dark:text-white truncate">{formatCurrency(stats.totalExpenses)}</p>
            </div>
          </div>

          {/* Card 4: Lucro Líquido */}
          <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden">
            <div className="absolute right-0 top-0 p-2 opacity-5">
              <TrendingUp size={80} />
            </div>
            <div className="bg-emerald-50 dark:bg-emerald-900/20 w-10 h-10 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-2 z-10">
              <TrendingUp size={20} />
            </div>
            <div className="z-10">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Lucro</p>
              <p className="text-lg font-black text-gray-900 dark:text-white truncate">{formatCurrency(stats.netProfit)}</p>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
            <h3 className="text-sm font-bold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
              <div className="w-1 h-4 bg-red-600 rounded-full"></div>
              Top Peças Vendidas
            </h3>
            <div className="h-64 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topItemsData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={theme === 'dark' ? '#333' : '#eee'} />
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 10, fill: theme === 'dark' ? '#999' : '#666' }} />
                  <Tooltip
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#111' : '#fff',
                      borderColor: theme === 'dark' ? '#333' : '#eee',
                      borderRadius: '12px',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="count" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
            <h3 className="text-sm font-bold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
              <div className="w-1 h-4 bg-red-600 rounded-full"></div>
              Origem da Receita
            </h3>
            <div className="h-64 w-full flex flex-col items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={revenueSourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {revenueSourceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 1 ? (theme === 'dark' ? '#333' : '#eee') : COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#111' : '#fff',
                      borderColor: theme === 'dark' ? '#333' : '#eee',
                      borderRadius: '12px',
                      fontSize: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-6 mt-2">
                {revenueSourceData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: i === 1 ? (theme === 'dark' ? '#333' : '#eee') : COLORS[i] }} />
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400">{d.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
