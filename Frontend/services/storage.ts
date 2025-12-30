import { InventoryItem, Sale, MaintenanceService, Expense, Quote, Customer, Appointment, ServiceOrder, ServiceCatalogItem } from '../types';

const KEYS = {
  INVENTORY: 'motomaster_inventory',
  SALES: 'motomaster_sales',
  SERVICES: 'motomaster_services',
  EXPENSES: 'moto_app_expenses',
  QUOTES: 'motomaster_quotes',
  CUSTOMERS: 'moto_app_customers',
  APPOINTMENTS: 'moto_app_appointments',
  SERVICE_ORDERS: 'moto_app_service_orders',
  SERVICE_CATALOG: 'moto_app_service_catalog'
};

export const storage = {
  getInventory: (): InventoryItem[] => JSON.parse(localStorage.getItem(KEYS.INVENTORY) || '[]'),
  saveInventory: (inventory: InventoryItem[]) => localStorage.setItem(KEYS.INVENTORY, JSON.stringify(inventory)),

  getSales: (): Sale[] => JSON.parse(localStorage.getItem(KEYS.SALES) || '[]'),
  saveSales: (sales: Sale[]) => localStorage.setItem(KEYS.SALES, JSON.stringify(sales)),

  getServices: (): MaintenanceService[] => JSON.parse(localStorage.getItem(KEYS.SERVICES) || '[]'),
  saveServices: (services: MaintenanceService[]) => localStorage.setItem(KEYS.SERVICES, JSON.stringify(services)),

  getQuotes: (): Quote[] => JSON.parse(localStorage.getItem(KEYS.QUOTES) || '[]'),
  saveQuotes: (quotes: Quote[]) => localStorage.setItem(KEYS.QUOTES, JSON.stringify(quotes)),

  getExpenses: (): Expense[] => JSON.parse(localStorage.getItem(KEYS.EXPENSES) || '[]'),
  saveExpenses: (expenses: Expense[]) => localStorage.setItem(KEYS.EXPENSES, JSON.stringify(expenses)),

  getCustomers: (): Customer[] => JSON.parse(localStorage.getItem(KEYS.CUSTOMERS) || '[]'),
  saveCustomers: (customers: Customer[]) => localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers)),

  getAppointments: (): Appointment[] => JSON.parse(localStorage.getItem(KEYS.APPOINTMENTS) || '[]'),
  saveAppointments: (appointments: Appointment[]) => localStorage.setItem(KEYS.APPOINTMENTS, JSON.stringify(appointments)),

  getServiceOrders: (): ServiceOrder[] => JSON.parse(localStorage.getItem(KEYS.SERVICE_ORDERS) || '[]'),
  saveServiceOrders: (orders: ServiceOrder[]) => localStorage.setItem(KEYS.SERVICE_ORDERS, JSON.stringify(orders)),

  getServiceCatalog: (): ServiceCatalogItem[] => JSON.parse(localStorage.getItem(KEYS.SERVICE_CATALOG) || '[]'),
  saveServiceCatalog: (catalog: ServiceCatalogItem[]) => localStorage.setItem(KEYS.SERVICE_CATALOG, JSON.stringify(catalog)),
};
