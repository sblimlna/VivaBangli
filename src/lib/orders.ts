export interface OrderItem {
  id: string;
  timestamp: string;
  type: "Wisata" | "Kuliner" | "Transport";
  itemName: string;
  price: number;
  quantity: number;
  totalPrice: number;
  userName: string;
  details: string;
  paymentMethod: string;
  status: "Menunggu Konfirmasi" | "Diproses" | "Selesai" | "Dibatalkan";
}

// Key for local storage
const ORDERS_STORAGE_KEY = "vivabangli_customer_orders";

// Utility to generate unique ID
function generateOrderID(): string {
  const prefix = "VBA";
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, ""); // e.g. 20260531
  const randomNum = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
  return `${prefix}-${dateStr}-${randomNum}`;
}

// 1. Get all saved orders from localStorage
export function getOrders(): OrderItem[] {
  try {
    const rawData = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!rawData) return [];
    return JSON.parse(rawData);
  } catch (error) {
    console.error("Failed to fetch orders from local storage:", error);
    return [];
  }
}

// 2. Add an order and return the newly created OrderItem
export function addOrder(order: Omit<OrderItem, "id" | "timestamp" | "status">): OrderItem {
  const orders = getOrders();
  
  const newOrder: OrderItem = {
    ...order,
    id: generateOrderID(),
    timestamp: new Date().toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
    status: "Menunggu Konfirmasi",
  };

  orders.unshift(newOrder); // Add to the beginning of the list (newest first)
  
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch (error) {
    console.error("Failed to save new order to local storage:", error);
  }

  return newOrder;
}

// 3. Update the status of an order (used by customer or simulated check)
export function updateOrderStatus(id: string, status: OrderItem["status"]): void {
  const orders = getOrders();
  const updatedOrders = orders.map((o) => (o.id === id ? { ...o, status } : o));
  
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
  } catch (error) {
    console.error("Failed to update order status inside local storage:", error);
  }
}

// 4. Delete an order from local storage
export function deleteOrder(id: string): void {
  const orders = getOrders();
  const filtered = orders.filter((o) => o.id !== id);
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Failed to delete order from local storage:", error);
  }
}
