export type UserRole = 'admin' | 'restaurant_owner' | 'rider' | 'customer';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface Order {
  _id: string;
  orderNumber: string;
  status: OrderStatus;
  total: number;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  items: OrderItem[];
  restaurant: { _id: string; name: string; logo?: string };
  customer?: { _id: string; name: string; email: string };
  rider?: { _id: string; name: string; phone?: string };
  deliveryAddress: DeliveryAddress;
  paymentMethod: string;
  specialInstructions?: string;
  estimatedDeliveryTime?: string;
  statusHistory: { status: string; timestamp: string; note?: string }[];
  createdAt: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export interface DeliveryAddress {
  street: string;
  city: string;
  postalCode: string;
  coordinates?: { lat: number; lng: number };
}

export interface Restaurant {
  _id: string;
  name: string;
  description?: string;
  cuisine: string[];
  rating: number;
  deliveryFee: number;
  estimatedDeliveryTime: number;
  isOpen: boolean;
  logo?: string;
  coverImage?: string;
  address: DeliveryAddress;
  menu?: MenuItem[];
}

export interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  isAvailable: boolean;
  preparationTime: number;
}

export interface DashboardStats {
  stats: {
    totalUsers: number;
    totalOrders: number;
    totalRestaurants: number;
    activeRiders: number;
  };
  revenueData: { _id: string; revenue: number; orders: number }[];
  ordersByStatus: { _id: string; count: number }[];
  usersByRole: { _id: string; count: number }[];
}

export interface NavItem {
  label: string;
  path: string;
  icon: string;
  badge?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  token?: string;
  user?: AuthUser;
}
