
import { InventoryItem, Sale, MaintenanceService, Expense, Quote, Customer, Appointment, ServiceOrder, ServiceCatalogItem } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const api = {
    // Inventory
    getInventory: async (): Promise<InventoryItem[]> => {
        const res = await fetch(`${API_URL}/inventory`);
        const data = await res.json();
        return data.map((item: any) => ({
            ...item,
            buyPrice: item.buy_price,
            sellPrice: item.sell_price,
            currentStock: item.current_stock,
            criticalStock: item.critical_stock,
            compatibleModels: item.compatible_models || [],
            dateAdded: item.date_added
        }));
    },
    createInventoryItem: async (item: Omit<InventoryItem, 'id'>) => {
        const payload = {
            ...item,
            buy_price: item.buyPrice,
            sell_price: item.sellPrice,
            current_stock: item.currentStock,
            critical_stock: item.criticalStock,
            compatible_models: item.compatibleModels,
            date_added: item.dateAdded
        };
        // @ts-ignore
        delete payload.buyPrice;
        // @ts-ignore
        delete payload.sellPrice;
        // @ts-ignore
        delete payload.currentStock;
        // @ts-ignore
        delete payload.criticalStock;
        // @ts-ignore
        delete payload.compatibleModels;
        // @ts-ignore
        delete payload.dateAdded;

        const res = await fetch(`${API_URL}/inventory`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        return res.json();
    },
    updateInventoryItem: async (id: string, item: Partial<InventoryItem>) => {
        const payload: any = { ...item };
        if (item.buyPrice !== undefined) { payload.buy_price = item.buyPrice; delete payload.buyPrice; }
        if (item.sellPrice !== undefined) { payload.sell_price = item.sellPrice; delete payload.sellPrice; }
        if (item.currentStock !== undefined) { payload.current_stock = item.currentStock; delete payload.currentStock; }
        if (item.criticalStock !== undefined) { payload.critical_stock = item.criticalStock; delete payload.criticalStock; }
        if (item.compatibleModels !== undefined) { payload.compatible_models = item.compatibleModels; delete payload.compatibleModels; }
        if (item.dateAdded !== undefined) { payload.date_added = item.dateAdded; delete payload.dateAdded; }

        const res = await fetch(`${API_URL}/inventory/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        return res.json();
    },
    deleteInventoryItem: async (id: string) => {
        await fetch(`${API_URL}/inventory/${id}`, { method: 'DELETE' });
    },

    // Sales
    getSales: async (): Promise<Sale[]> => {
        const res = await fetch(`${API_URL}/sales`);
        const data = await res.json();
        return data.map((sale: any) => ({
            id: sale.id,
            customerName: sale.customer_name,
            totalAmount: sale.total_amount,
            paymentMethod: sale.payment_method,
            type: sale.type,
            mechanic: sale.mechanic,
            date: sale.date,
            items: sale.sale_items ? sale.sale_items.map((i: any) => ({
                itemId: i.item_id,
                quantity: i.quantity,
                priceAtSale: i.price_at_sale
            })) : []
        }));
    },
    createSale: async (sale: any) => {
        const res = await fetch(`${API_URL}/sales`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sale),
        });
        return res.json();
    },

    // Services (Maintenance/Quick Service)
    getMaintenanceServices: async (): Promise<MaintenanceService[]> => {
        const res = await fetch(`${API_URL}/maintenance`);
        const data = await res.json();
        return data.map((item: any) => ({
            id: item.id,
            customerName: item.customer_name,
            bikeModel: item.bike_model,
            bikeYear: item.bike_year,
            bikePlate: item.bike_plate,
            defects: item.defects,
            serviceDescription: item.service_description,
            serviceValue: item.service_value,
            totalValue: item.total_value,
            date: item.date,
            type: item.type,
            mechanic: item.mechanic,
            partsUsed: item.parts_used ? item.parts_used.map((p: any) => ({
                itemId: p.item_id,
                quantity: p.quantity,
                priceAtSale: p.price_at_sale
            })) : []
        }));
    },
    createMaintenanceService: async (service: any) => {
        const res = await fetch(`${API_URL}/maintenance`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(service),
        });
        return res.json();
    },

    // Service Orders
    getServiceOrders: async (): Promise<ServiceOrder[]> => {
        const res = await fetch(`${API_URL}/service-orders`);
        const data = await res.json();
        return data.map((so: any) => ({
            id: so.id,
            customerId: so.customer_id,
            customerName: so.customer_name,
            bikeModel: so.bike_model,
            bikePlate: so.bike_plate,
            mechanic: so.mechanic,
            status: so.status,
            totalParts: so.total_parts,
            totalLabor: so.total_labor,
            totalValue: so.total_value,
            date: so.date,
            workDescription: so.work_description,
            items: so.service_order_items ? so.service_order_items.map((i: any) => ({
                name: i.name,
                quantity: i.quantity,
                unitPrice: i.unit_price,
                total: i.total,
                type: i.type
            })) : []
        }));
    },
    createServiceOrder: async (order: any) => {
        const res = await fetch(`${API_URL}/service-orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order),
        });
        return res.json();
    },
    updateServiceOrderStatus: async (id: string, status: string) => {
        await fetch(`${API_URL}/service-orders/${id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
        });
    },

    // Customers
    getCustomers: async (): Promise<Customer[]> => {
        const res = await fetch(`${API_URL}/customers`);
        const data = await res.json();
        return data.map((c: any) => ({
            ...c,
            bikes: c.vehicles || []
        }));
    },
    createCustomer: async (customer: any) => {
        const res = await fetch(`${API_URL}/customers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(customer),
        });
        return res.json();
    },
    updateCustomer: async (id: string, customer: any) => {
        const res = await fetch(`${API_URL}/customers/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(customer),
        });
        return res.json();
    },
    getCustomerHistory: async (id: string) => {
        const res = await fetch(`${API_URL}/customers/${id}/history`);
        return res.json();
    },
    deleteCustomer: async (id: string) => {
        await fetch(`${API_URL}/customers/${id}`, { method: 'DELETE' });
    },

    // Scheduling
    getAppointments: async (): Promise<Appointment[]> => {
        const res = await fetch(`${API_URL}/schedule`);
        const data = await res.json();
        return data.map((a: any) => ({
            id: a.id,
            customerName: a.customer_name,
            phone: a.phone,
            bikeModel: a.bike_model,
            date: a.date,
            time: a.time,
            notes: a.notes,
            status: a.status
        }));
    },
    createAppointment: async (appt: any) => {
        const payload = {
            customer_name: appt.customerName,
            phone: appt.phone,
            bike_model: appt.bikeModel,
            date: appt.date,
            time: appt.time,
            notes: appt.notes,
            status: appt.status || 'pending'
        };
        const res = await fetch(`${API_URL}/schedule`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        return res.json();
    },
    updateAppointment: async (id: string, updates: any) => {
        const payload: any = {};
        if (updates.customerName !== undefined) payload.customer_name = updates.customerName;
        if (updates.phone !== undefined) payload.phone = updates.phone;
        if (updates.bikeModel !== undefined) payload.bike_model = updates.bikeModel;
        if (updates.date !== undefined) payload.date = updates.date;
        if (updates.time !== undefined) payload.time = updates.time;
        if (updates.notes !== undefined) payload.notes = updates.notes;
        if (updates.status !== undefined) payload.status = updates.status;

        const res = await fetch(`${API_URL}/schedule/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        return res.json();
    },
    deleteAppointment: async (id: string) => {
        await fetch(`${API_URL}/schedule/${id}`, { method: 'DELETE' });
    },

    // Quotes
    getQuotes: async (): Promise<Quote[]> => {
        const res = await fetch(`${API_URL}/quotes`);
        return res.json();
    },
    createQuote: async (quote: any) => {
        const res = await fetch(`${API_URL}/quotes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(quote),
        });
        return res.json();
    },
    deleteQuote: async (id: string) => {
        await fetch(`${API_URL}/quotes/${id}`, { method: 'DELETE' });
    },

    // Expenses
    getExpenses: async (): Promise<Expense[]> => {
        const res = await fetch(`${API_URL}/expenses`);
        return res.json();
    },
    createExpense: async (expense: any) => {
        const res = await fetch(`${API_URL}/expenses`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(expense),
        });
        return res.json();
    },

    // Dashboard
    getDashboardStats: async () => {
        const res = await fetch(`${API_URL}/dashboard/stats`);
        return res.json();
    },

    // Auth
    login: async (credentials: any) => {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials),
        });
        if (!res.ok) {
            throw new Error('Login failed');
        }
        return res.json();
    },

    // Service Catalog
    getServiceCatalog: async (): Promise<ServiceCatalogItem[]> => {
        const res = await fetch(`${API_URL}/services`);
        const data = await res.json();
        return data.map((item: any) => ({
            ...item,
            compatibleModels: item.compatible_models || item.compatibleModels || []
        }));
    },

    createServiceCatalogItem: async (item: ServiceCatalogItem | Omit<ServiceCatalogItem, 'id'>) => {
        // Map to snake_case for DB
        const payload = {
            ...item,
            compatible_models: item.compatibleModels
        };
        // @ts-ignore
        delete payload.compatibleModels;

        const res = await fetch(`${API_URL}/services`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        return res.json();
    }
};
