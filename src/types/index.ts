export type ID = string;

export type Phase = 'single' | 'three';
export type SalesMode = 'fixed' | 'quote' | 'both';
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type QuoteStatus = 'pending' | 'reviewing' | 'sent' | 'accepted' | 'rejected';
export type BuyerType = 'individual' | 'business';
export type CustomerStatus = 'active' | 'inactive';
export type TicketStatus = 'submitted' | 'reviewing' | 'answered';
export type TicketPriority = 'low' | 'medium' | 'high';

export type CategoryIconKey = 'threePhase' | 'singlePhase' | 'explosionProof' | 'brakeMotor' | 'gearbox';
export type ArticleIconKey = 'selection' | 'efficiency' | 'drive' | 'maintenance' | 'protection' | 'wiring';

export interface Category {
  id: ID;
  slug: string;
  name: string;
  description: string;
  icon: CategoryIconKey;
  /** شناسه دسته والد؛ null یعنی دسته اصلی (سطح اول). */
  parentId: ID | null;
  order: number;
}

export interface Brand {
  id: ID;
  slug: string;
  name: string;
  englishName: string;
  country: string;
  description: string;
  color: string;
  /** لوگوی آپلودشده برند (data URL در نسخه نمایشی). */
  logo?: string;
  order: number;
}

export interface SpecRow {
  label: string;
  value: string;
}

export interface Product {
  id: ID;
  slug: string;
  name: string;
  categoryId: ID;
  brandId: ID;
  model: string;
  sku: string;
  powerKw: number;
  powerHp: number;
  rpm: number;
  voltage: number;
  phase: Phase;
  ipRating: string;
  efficiencyClass: string;
  mounting: string;
  price: number | null;
  salesMode: SalesMode;
  stock: number;
  warrantyMonths: number;
  shortDescription: string;
  description: string;
  features: string[];
  extraSpecs: SpecRow[];
  /** تصویر اصلی آپلودشده محصول (data URL در نسخه نمایشی). */
  image?: string;
  featured: boolean;
  active: boolean;
  popularity: number;
  createdAt: string;
}

export interface Article {
  id: ID;
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  category: string;
  readTime: number;
  icon: ArticleIconKey;
  /** تصویر شاخص آپلودشده مقاله (data URL در نسخه نمایشی). */
  image?: string;
  published: boolean;
  createdAt: string;
}

export interface Banner {
  id: ID;
  badge: string;
  title: string;
  subtitle: string;
  primaryLabel: string;
  primaryLink: string;
  secondaryLabel: string;
  secondaryLink: string;
  /** تصویر پس‌زمینه/شاخص بنر (data URL در نسخه نمایشی). */
  image?: string;
  active: boolean;
  order: number;
}

export interface Customer {
  id: ID;
  name: string;
  company: string;
  phone: string;
  email: string;
  type: BuyerType;
  status: CustomerStatus;
  note: string;
  createdAt: string;
}

export interface Address {
  id: ID;
  title: string;
  receiver: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  isDefault: boolean;
}

export interface CompanyInfo {
  name: string;
  economicCode: string;
  nationalId: string;
  industry: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
}

export interface UserProfile {
  fullName: string;
  phone: string;
  email: string;
  nationalId: string;
  buyerType: BuyerType;
}

export interface SupportTicket {
  id: ID;
  subject: string;
  category: string;
  priority: TicketPriority;
  description: string;
  status: TicketStatus;
  createdAt: string;
  response?: string;
  contactName?: string;
  phone?: string;
  email?: string;
}

export interface OrderItem {
  productId: ID;
  name: string;
  brandName: string;
  model: string;
  categorySlug: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface ShippingMethod {
  id: string;
  title: string;
  description: string;
  cost: number;
  days: string;
}

export interface Order {
  id: ID;
  code: string;
  customerName: string;
  phone: string;
  email: string;
  buyerType: BuyerType;
  companyName: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  shippingMethodId: string;
  shippingTitle: string;
  shippingCost: number;
  subtotal: number;
  total: number;
  items: OrderItem[];
  status: OrderStatus;
  note: string;
  trackingCode: string;
  isDemoUser: boolean;
  createdAt: string;
}

export interface QuoteItem {
  productId: ID;
  name: string;
  brandName: string;
  model: string;
  qty: number;
}

export interface UploadedFileMeta {
  name: string;
  size: number;
  type: string;
}

export interface QuoteRequest {
  id: ID;
  ref: string;
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  projectDescription: string;
  deliveryLocation: string;
  items: QuoteItem[];
  files: UploadedFileMeta[];
  status: QuoteStatus;
  adminNote: string;
  isDemoUser: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserWorkspace {
  profile: UserProfile;
  company: CompanyInfo;
  addresses: Address[];
}

export type AdminPermission =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'brands'
  | 'inventory'
  | 'orders'
  | 'quotations'
  | 'customers'
  | 'content'
  | 'banners'
  | 'reports'
  | 'users'
  | 'settings';

export type AdminUserStatus = 'active' | 'invited' | 'suspended';

export interface AdminRole {
  id: ID;
  name: string;
  description: string;
  permissions: AdminPermission[];
  isSystem: boolean;
  createdAt: string;
}

export interface AdminUser {
  id: ID;
  name: string;
  username: string;
  email: string;
  roleId: ID;
  status: AdminUserStatus;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AdminSettings {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  address: string;
  workingHours: string;
  orderPrefix: string;
  quotePrefix: string;
  lowStockThreshold: number;
  updatedAt: string;
}

export interface Database {
  version: number;
  products: Product[];
  categories: Category[];
  brands: Brand[];
  articles: Article[];
  banners: Banner[];
  orders: Order[];
  quotations: QuoteRequest[];
  customers: Customer[];
  tickets: SupportTicket[];
  user: UserWorkspace;
  adminRoles: AdminRole[];
  adminUsers: AdminUser[];
  settings: AdminSettings;
}

export interface QuoteDraftLine {
  productId: ID;
  qty: number;
}

export interface ProductFilterState {
  category: string;
  brands: string[];
  powers: string[];
  rpms: string[];
  voltages: string[];
  phases: string[];
  ipRatings: string[];
  efficiencies: string[];
  mountings: string[];
  priceMin: string;
  priceMax: string;
  inStockOnly: boolean;
}

export interface StoreSettings {
  demoNoticeDismissed?: boolean;
}
