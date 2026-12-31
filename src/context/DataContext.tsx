import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { formatNumber, toEnglishDigits } from '../lib/format';
import { uniqueSlug } from '../lib/slug';
import { createId, readStorage, writeStorage } from '../lib/storage';
import { normalizePhone } from '../lib/validation';
import { loadDatabase, resetDatabase, saveDatabase } from '../services/db';
import { useAuth } from './AuthContext';
import type {
  Address,
  AdminPermission,
  AdminRole,
  AdminSettings,
  AdminUser,
  AdminUserStatus,
  Article,
  Banner,
  Brand,
  BuyerType,
  Category,
  CompanyInfo,
  Customer,
  Database,
  ID,
  Order,
  OrderStatus,
  Product,
  QuoteRequest,
  QuoteStatus,
  SupportTicket,
  TicketPriority,
  UserProfile,
  UserWorkspace,
} from '../types';

export type ProductInput = Omit<Product, 'id' | 'slug' | 'createdAt'>;
export type CategoryInput = Omit<Category, 'id' | 'slug'>;
export type BrandInput = Omit<Brand, 'id' | 'slug'>;
export type ArticleInput = Omit<Article, 'id' | 'slug' | 'createdAt'>;
export type BannerInput = Omit<Banner, 'id'>;
export type CustomerInput = Omit<Customer, 'id' | 'createdAt'>;
export type AddressInput = Omit<Address, 'id'> & { id?: ID };
export type NewOrderInput = Omit<Order, 'id' | 'code' | 'trackingCode' | 'createdAt' | 'status' | 'isDemoUser'>;
export type NewQuoteInput = Omit<
  QuoteRequest,
  'id' | 'ref' | 'status' | 'adminNote' | 'isDemoUser' | 'createdAt' | 'updatedAt'
>;
export type NewTicketInput = {
  subject: string;
  category: string;
  priority: TicketPriority;
  description: string;
  contactName?: string;
  phone?: string;
  email?: string;
};
export type AdminUserInput = {
  id?: ID;
  name: string;
  username: string;
  email: string;
  roleId: ID;
  status: AdminUserStatus;
};
export type AdminRoleInput = {
  id?: ID;
  name: string;
  description: string;
  permissions: AdminPermission[];
};

const ALL_ADMIN_PERMISSIONS: AdminPermission[] = [
  'dashboard',
  'products',
  'categories',
  'brands',
  'inventory',
  'orders',
  'quotations',
  'customers',
  'content',
  'banners',
  'reports',
  'users',
  'settings',
];

interface ActionResult {
  ok: boolean;
  message?: string;
}

interface DataContextValue {
  db: Database;
  resetAllData: () => void;
  createProduct: (input: ProductInput) => Product;
  updateProduct: (id: ID, patch: Partial<Product>) => void;
  deleteProduct: (id: ID) => void;
  addCategory: (input: CategoryInput) => Category;
  updateCategory: (id: ID, patch: Partial<CategoryInput>) => void;
  deleteCategory: (id: ID) => ActionResult;
  addBrand: (input: BrandInput) => Brand;
  updateBrand: (id: ID, patch: Partial<BrandInput>) => void;
  deleteBrand: (id: ID) => ActionResult;
  addArticle: (input: ArticleInput) => Article;
  updateArticle: (id: ID, patch: Partial<ArticleInput>) => void;
  deleteArticle: (id: ID) => void;
  addBanner: (input: BannerInput) => Banner;
  updateBanner: (id: ID, patch: Partial<BannerInput>) => void;
  deleteBanner: (id: ID) => void;
  addOrder: (input: NewOrderInput) => Order;
  updateOrderStatus: (id: ID, status: OrderStatus) => void;
  addQuote: (input: NewQuoteInput) => QuoteRequest;
  updateQuote: (id: ID, patch: { status?: QuoteStatus; adminNote?: string }) => void;
  saveCustomer: (input: CustomerInput & { id?: ID }) => Customer;
  deleteCustomer: (id: ID) => void;
  addTicket: (input: NewTicketInput) => SupportTicket;
  updateProfile: (profile: UserProfile) => void;
  updateCompany: (company: CompanyInfo) => void;
  saveAddress: (input: AddressInput) => Address;
  deleteAddress: (id: ID) => void;
  setDefaultAddress: (id: ID) => void;
  saveAdminUser: (input: AdminUserInput) => AdminUser;
  deleteAdminUser: (id: ID) => ActionResult;
  saveAdminRole: (input: AdminRoleInput) => AdminRole;
  deleteAdminRole: (id: ID) => ActionResult;
  updateSettings: (patch: Partial<AdminSettings>) => void;
}

const DataContext = createContext<DataContextValue | null>(null);
const ACCOUNTS_KEY = 'user-accounts:v1';

function createEmptyWorkspace(phone: string): UserWorkspace {
  return {
    profile: { fullName: '', phone, email: '', nationalId: '', buyerType: 'individual' },
    company: { name: '', economicCode: '', nationalId: '', industry: '', contactPerson: '', phone: '', email: '', address: '' },
    addresses: [],
  };
}

function nextQuoteRef(existing: string[], prefix = 'RFQ'): string {
  const cleanPrefix = prefix.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || 'RFQ';
  const faYear = toEnglishDigits(new Intl.DateTimeFormat('fa-IR', { year: 'numeric' }).format(new Date())).replace(
    /\D/g,
    '',
  );
  const year = faYear.length === 4 ? faYear : '1404';
  for (let i = 0; i < 30; i += 1) {
    const ref = `${cleanPrefix}-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
    if (!existing.includes(ref)) return ref;
  }
  return `${cleanPrefix}-${year}-${Date.now().toString().slice(-6)}`;
}

function upsertCustomer(
  db: Database,
  input: { name: string; company: string; phone: string; email: string; type: BuyerType; note: string },
): Customer[] {
  const phone = normalizePhone(input.phone);
  const existing = db.customers.find((customer) => normalizePhone(customer.phone) === phone);
  if (existing) {
    return db.customers.map((customer) =>
      customer.id === existing.id
        ? {
            ...customer,
            name: input.name.trim() || customer.name,
            company: input.company.trim() || customer.company,
            email: input.email.trim() || customer.email,
            type: input.type === 'business' ? 'business' : customer.type,
          }
        : customer,
    );
  }
  const customer: Customer = {
    id: createId('cust'),
    name: input.name.trim() || 'مشتری بدون نام',
    company: input.company.trim(),
    phone,
    email: input.email.trim(),
    type: input.type,
    status: 'active',
    note: input.note,
    createdAt: new Date().toISOString(),
  };
  return [...db.customers, customer];
}

export function DataProvider({ children }: { children: ReactNode }) {
  const { phone } = useAuth();
  const [db, setDb] = useState<Database>(() => loadDatabase());
  const activePhoneRef = useRef<string | null>(null);

  useEffect(() => {
    if (!phone) {
      if (!activePhoneRef.current) return;
      const accounts = readStorage<Record<string, UserWorkspace>>(ACCOUNTS_KEY, {});
      accounts[activePhoneRef.current] = db.user;
      writeStorage(ACCOUNTS_KEY, accounts);
      return;
    }
    if (activePhoneRef.current === phone) return;
    const accounts = readStorage<Record<string, UserWorkspace>>(ACCOUNTS_KEY, {});
    const previousPhone = activePhoneRef.current;
    if (previousPhone && previousPhone !== phone) accounts[previousPhone] = db.user;
    let target = accounts[phone];
    if (!target) {
      target = db.user.profile.phone === phone ? db.user : createEmptyWorkspace(phone);
      accounts[phone] = target;
    }
    writeStorage(ACCOUNTS_KEY, accounts);
    activePhoneRef.current = phone;
    setDb((prev) => ({ ...prev, user: target as UserWorkspace }));
    // با تغییر شماره ورود، فضای کاری همان شماره بارگذاری شود.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone]);

  const commit = (next: Database): void => {
    saveDatabase(next);
    setDb(next);
  };

  const resetAllData = (): void => {
    const fresh = resetDatabase();
    setDb(fresh);
  };

  const createProduct = (input: ProductInput): Product => {
    const id = createId('p');
    const product: Product = {
      ...input,
      id,
      slug: uniqueSlug(
        `${input.model}-${input.sku}`,
        db.products.map((p) => p.slug),
        id.slice(-4),
      ),
      createdAt: new Date().toISOString(),
    };
    commit({ ...db, products: [...db.products, product] });
    return product;
  };

  const updateProduct = (id: ID, patch: Partial<Product>): void => {
    commit({ ...db, products: db.products.map((p) => (p.id === id ? { ...p, ...patch, id: p.id } : p)) });
  };

  const deleteProduct = (id: ID): void => {
    commit({ ...db, products: db.products.filter((p) => p.id !== id) });
  };

  const addCategory = (input: CategoryInput): Category => {
    const id = createId('cat');
    const category: Category = {
      ...input,
      id,
      slug: uniqueSlug(
        input.name,
        db.categories.map((c) => c.slug),
        id.slice(-4),
      ),
    };
    commit({ ...db, categories: [...db.categories, category] });
    return category;
  };

  const updateCategory = (id: ID, patch: Partial<CategoryInput>): void => {
    commit({ ...db, categories: db.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  };

  const deleteCategory = (id: ID): ActionResult => {
    if (db.categories.some((c) => c.parentId === id)) {
      return { ok: false, message: 'این دسته زیر‌دسته دارد؛ ابتدا زیر‌دسته‌ها را حذف یا به دسته دیگری منتقل کنید.' };
    }
    if (db.products.some((p) => p.categoryId === id)) {
      return { ok: false, message: 'ابتدا محصولات این دسته‌بندی را جابه‌جا یا حذف کنید.' };
    }
    commit({ ...db, categories: db.categories.filter((c) => c.id !== id) });
    return { ok: true };
  };

  const addBrand = (input: BrandInput): Brand => {
    const id = createId('brand');
    const brand: Brand = {
      ...input,
      id,
      slug: uniqueSlug(
        input.englishName || input.name,
        db.brands.map((b) => b.slug),
        id.slice(-4),
      ),
    };
    commit({ ...db, brands: [...db.brands, brand] });
    return brand;
  };

  const updateBrand = (id: ID, patch: Partial<BrandInput>): void => {
    commit({ ...db, brands: db.brands.map((b) => (b.id === id ? { ...b, ...patch } : b)) });
  };

  const deleteBrand = (id: ID): ActionResult => {
    if (db.products.some((p) => p.brandId === id)) {
      return { ok: false, message: 'ابتدا محصولات این برند را جابه‌جا یا حذف کنید.' };
    }
    commit({ ...db, brands: db.brands.filter((b) => b.id !== id) });
    return { ok: true };
  };

  const addArticle = (input: ArticleInput): Article => {
    const id = createId('art');
    const article: Article = {
      ...input,
      id,
      slug: uniqueSlug(
        input.title,
        db.articles.map((a) => a.slug),
        id.slice(-4),
      ),
      createdAt: new Date().toISOString(),
    };
    commit({ ...db, articles: [article, ...db.articles] });
    return article;
  };

  const updateArticle = (id: ID, patch: Partial<ArticleInput>): void => {
    commit({ ...db, articles: db.articles.map((a) => (a.id === id ? { ...a, ...patch } : a)) });
  };

  const deleteArticle = (id: ID): void => {
    commit({ ...db, articles: db.articles.filter((a) => a.id !== id) });
  };

  const addBanner = (input: BannerInput): Banner => {
    const banner: Banner = { ...input, id: createId('ban') };
    commit({ ...db, banners: [...db.banners, banner] });
    return banner;
  };

  const updateBanner = (id: ID, patch: Partial<BannerInput>): void => {
    commit({ ...db, banners: db.banners.map((b) => (b.id === id ? { ...b, ...patch } : b)) });
  };

  const deleteBanner = (id: ID): void => {
    commit({ ...db, banners: db.banners.filter((b) => b.id !== id) });
  };

  const addOrder = (input: NewOrderInput): Order => {
    const existingCodes = db.orders.map((o) => o.code);
    const prefix = (db.settings?.orderPrefix || 'WI').trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || 'WI';
    let code = '';
    do {
      code = `${prefix}-${Date.now().toString().slice(-5)}${Math.floor(Math.random() * 10)}`;
    } while (existingCodes.includes(code));
    const order: Order = {
      ...input,
      id: createId('ord'),
      code,
      status: 'pending',
      trackingCode: `TRK-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      isDemoUser: true,
    };
    const customers = upsertCustomer(db, {
      name: input.customerName,
      company: input.companyName,
      phone: input.phone,
      email: input.email,
      type: input.buyerType,
      note: 'ایجادشده از فرم سفارش نمایشی',
    });
    commit({ ...db, orders: [order, ...db.orders], customers });
    return order;
  };

  const updateOrderStatus = (id: ID, status: OrderStatus): void => {
    commit({ ...db, orders: db.orders.map((o) => (o.id === id ? { ...o, status } : o)) });
  };

  const addQuote = (input: NewQuoteInput): QuoteRequest => {
    const now = new Date().toISOString();
    const quote: QuoteRequest = {
      ...input,
      id: createId('q'),
      ref: nextQuoteRef(db.quotations.map((q) => q.ref), db.settings?.quotePrefix),
      status: 'pending',
      adminNote: '',
      isDemoUser: true,
      createdAt: now,
      updatedAt: now,
    };
    const firstItem = input.items[0];
    const customers = upsertCustomer(db, {
      name: input.contactName,
      company: input.companyName,
      phone: input.phone,
      email: input.email,
      type: 'business',
      note: firstItem ? `ایجادشده از درخواست استعلام نمایشی (${input.items.length} قلم کالا)` : 'ایجادشده از درخواست استعلام نمایشی',
    });
    commit({ ...db, quotations: [quote, ...db.quotations], customers });
    return quote;
  };

  const updateQuote = (id: ID, patch: { status?: QuoteStatus; adminNote?: string }): void => {
    commit({
      ...db,
      quotations: db.quotations.map((q) =>
        q.id === id ? { ...q, ...patch, updatedAt: new Date().toISOString() } : q,
      ),
    });
  };

  const saveCustomer = (input: CustomerInput & { id?: ID }): Customer => {
    if (input.id) {
      const existing = db.customers.find((c) => c.id === input.id);
      if (existing) {
        const updated: Customer = { ...existing, ...input, id: existing.id };
        commit({ ...db, customers: db.customers.map((c) => (c.id === existing.id ? updated : c)) });
        return updated;
      }
    }
    const created: Customer = {
      ...input,
      id: createId('cust'),
      phone: normalizePhone(input.phone),
      createdAt: new Date().toISOString(),
    };
    commit({ ...db, customers: [...db.customers, created] });
    return created;
  };

  const deleteCustomer = (id: ID): void => {
    commit({ ...db, customers: db.customers.filter((c) => c.id !== id) });
  };

  const addTicket = (input: NewTicketInput): SupportTicket => {
    const ticket: SupportTicket = {
      ...input,
      id: createId('ticket'),
      status: 'submitted',
      createdAt: new Date().toISOString(),
    };
    commit({ ...db, tickets: [ticket, ...db.tickets] });
    return ticket;
  };

  const persistUser = (nextUser: UserWorkspace): void => {
    const activePhone = activePhoneRef.current;
    if (activePhone) {
      const accounts = readStorage<Record<string, UserWorkspace>>(ACCOUNTS_KEY, {});
      accounts[activePhone] = nextUser;
      writeStorage(ACCOUNTS_KEY, accounts);
    }
    commit({ ...db, user: nextUser });
  };

  const updateProfile = (profile: UserProfile): void => {
    persistUser({ ...db.user, profile });
  };

  const updateCompany = (company: CompanyInfo): void => {
    persistUser({ ...db.user, company });
  };

  const saveAddress = (input: AddressInput): Address => {
    const id = input.id ?? createId('addr');
    const addresses = db.user.addresses;
    const exists = addresses.some((a) => a.id === id);
    const shouldBeDefault = input.isDefault || addresses.length === 0;
    const normalized: Address = { ...input, id, isDefault: shouldBeDefault || (!exists && addresses.length === 0) };
    let next: Address[];
    if (exists) {
      next = addresses.map((a) => (a.id === id ? normalized : a));
    } else {
      next = [...addresses, normalized];
    }
    if (shouldBeDefault) {
      next = next.map((a) => ({ ...a, isDefault: a.id === id }));
    } else if (!next.some((a) => a.isDefault) && next.length > 0) {
      next = next.map((a, index) => ({ ...a, isDefault: index === 0 }));
    }
    persistUser({ ...db.user, addresses: next });
    return normalized;
  };

  const deleteAddress = (id: ID): void => {
    let next = db.user.addresses.filter((a) => a.id !== id);
    if (next.length > 0 && !next.some((a) => a.isDefault)) {
      next = next.map((a, index) => ({ ...a, isDefault: index === 0 }));
    }
    persistUser({ ...db.user, addresses: next });
  };

  const setDefaultAddress = (id: ID): void => {
    persistUser({
      ...db.user,
      addresses: db.user.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
    });
  };

  const saveAdminUser = (input: AdminUserInput): AdminUser => {
    const normalized = {
      name: input.name.trim(),
      username: input.username.trim().toLowerCase(),
      email: input.email.trim().toLowerCase(),
      roleId: input.roleId,
      status: input.status,
    };
    if (input.id) {
      const existing = db.adminUsers.find((u) => u.id === input.id);
      if (existing) {
        const updated: AdminUser = { ...existing, ...normalized, id: existing.id };
        commit({ ...db, adminUsers: db.adminUsers.map((u) => (u.id === existing.id ? updated : u)) });
        return updated;
      }
    }
    const created: AdminUser = {
      ...normalized,
      id: createId('adm'),
      lastLoginAt: null,
      createdAt: new Date().toISOString(),
    };
    commit({ ...db, adminUsers: [...db.adminUsers, created] });
    return created;
  };

  const deleteAdminUser = (id: ID): ActionResult => {
    const user = db.adminUsers.find((u) => u.id === id);
    if (!user) return { ok: false, message: 'کاربر موردنظر پیدا نشد.' };
    if (user.username === 'admin') {
      return { ok: false, message: 'حساب مدیر اصلی نمایشی (admin) قابل حذف نیست.' };
    }
    if (user.roleId === 'role-super') {
      const remainingSuperAdmins = db.adminUsers.filter((u) => u.roleId === 'role-super' && u.id !== id);
      if (remainingSuperAdmins.length === 0) {
        return { ok: false, message: 'حداقل یک کاربر با نقش مدیر ارشد باید باقی بماند.' };
      }
    }
    commit({ ...db, adminUsers: db.adminUsers.filter((u) => u.id !== id) });
    return { ok: true };
  };

  const saveAdminRole = (input: AdminRoleInput): AdminRole => {
    if (input.id) {
      const existing = db.adminRoles.find((r) => r.id === input.id);
      if (existing) {
        const permissions =
          existing.id === 'role-super'
            ? ALL_ADMIN_PERMISSIONS
            : Array.from(new Set(input.permissions));
        const updated: AdminRole = {
          ...existing,
          name: input.name.trim() || existing.name,
          description: input.description.trim(),
          permissions,
        };
        commit({ ...db, adminRoles: db.adminRoles.map((r) => (r.id === existing.id ? updated : r)) });
        return updated;
      }
    }
    const created: AdminRole = {
      id: createId('role'),
      name: input.name.trim(),
      description: input.description.trim(),
      permissions: Array.from(new Set(input.permissions)),
      isSystem: false,
      createdAt: new Date().toISOString(),
    };
    commit({ ...db, adminRoles: [...db.adminRoles, created] });
    return created;
  };

  const deleteAdminRole = (id: ID): ActionResult => {
    const role = db.adminRoles.find((r) => r.id === id);
    if (!role) return { ok: false, message: 'نقش موردنظر پیدا نشد.' };
    if (role.isSystem) return { ok: false, message: 'نقش‌های سیستمی قابل حذف نیستند.' };
    const assigned = db.adminUsers.filter((u) => u.roleId === id).length;
    if (assigned > 0) {
      return { ok: false, message: `این نقش به ${formatNumber(assigned)} کاربر اختصاص دارد؛ ابتدا نقش آن‌ها را تغییر دهید.` };
    }
    commit({ ...db, adminRoles: db.adminRoles.filter((r) => r.id !== id) });
    return { ok: true };
  };

  const updateSettings = (patch: Partial<AdminSettings>): void => {
    commit({
      ...db,
      settings: { ...db.settings, ...patch, updatedAt: new Date().toISOString() },
    });
  };

  const value: DataContextValue = {
    db,
    resetAllData,
    createProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    addBrand,
    updateBrand,
    deleteBrand,
    addArticle,
    updateArticle,
    deleteArticle,
    addBanner,
    updateBanner,
    deleteBanner,
    addOrder,
    updateOrderStatus,
    addQuote,
    updateQuote,
    saveCustomer,
    deleteCustomer,
    addTicket,
    updateProfile,
    updateCompany,
    saveAddress,
    deleteAddress,
    setDefaultAddress,
    saveAdminUser,
    deleteAdminUser,
    saveAdminRole,
    deleteAdminRole,
    updateSettings,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}

/** داده اولیه برای فرم محصول جدید. */
export function emptyProductInput(categoryId: string, brandId: string): ProductInput {
  return {
    name: '',
    categoryId,
    brandId,
    model: '',
    sku: '',
    powerKw: 1.1,
    powerHp: 1.5,
    rpm: 1500,
    voltage: 400,
    phase: 'three',
    ipRating: 'IP55',
    efficiencyClass: 'IE2',
    mounting: 'B3',
    price: 10000000,
    salesMode: 'fixed',
    stock: 5,
    warrantyMonths: 12,
    shortDescription: '',
    description: '',
    features: [],
    extraSpecs: [],
    featured: false,
    active: true,
    popularity: 50,
  };
}
