
export interface InventoryItem {
  id: string;
  name: string;
  supplier: string;
  brand: string;
  model: string;
  buyPrice: number;
  sellPrice: number;
  currentStock: number;
  criticalStock: number;
  compatibleModels: string[];
  dateAdded: string;
}

export interface SaleItem {
  itemId: string;
  quantity: number;
  priceAtSale: number;
}

export interface Sale {
  id: string;
  customerName: string;
  items: SaleItem[];
  totalAmount: number;
  paymentMethod: 'Credito' | 'Debito' | 'Pix' | 'Dinheiro';
  date: string;
  type: 'product';
  mechanic?: string;
}

export interface MaintenanceService {
  id: string;
  customerName: string;
  bikeModel: string;
  bikeYear: string;
  bikePlate: string;
  defects: string;
  partsUsed: SaleItem[];
  serviceDescription: string;
  serviceValue: number;
  totalValue: number;
  date: string;
  type: 'service';
  paymentMethod?: 'Credito' | 'Debito' | 'Pix' | 'Dinheiro';
  status?: string;
  mechanic?: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string;
}

export interface Quote {
  id: string;
  customerName: string;
  customerPhone?: string;
  bikeModel?: string;
  bikeYear?: string;
  bikePlate?: string;
  items: SaleItem[];
  serviceDescription?: string;
  serviceValue?: number;
  totalValue: number;
  date: string;
}

export interface Appointment {
  id: string;
  customerName: string;
  bikeModel: string;
  phone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  mechanic?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string;
  bikes: { model: string; plate: string; year?: string }[];
  dateAdded: string;
}

export interface ServiceOrderItem {
  id: string; // can be inventory item id or generic for labor
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
  type: 'part' | 'service';
}

export interface ServiceOrder {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  bikeModel: string;
  bikePlate: string;
  bikeYear?: string;
  mechanic: string;
  status: 'Pendente' | 'Em Andamento' | 'Concluído' | 'Cancelado';
  items: ServiceOrderItem[];
  totalParts: number;
  totalLabor: number;
  totalValue: number;
  date: string;
  observations?: string;
  workDescription?: string;
}

export type TabType = 'dashboard' | 'add-inventory' | 'inventory-manager' | 'sales' | 'maintenance' | 'history' | 'quotes' | 'expenses' | 'customers' | 'scheduling' | 'service-orders' | 'service-catalog';

export interface ServiceCatalogItem {
  id: string;
  name: string;
  category: string;
  compatibleModels: string[]; // empty for universal
  years?: string;
  price: number;
}
