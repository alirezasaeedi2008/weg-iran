import { useMemo, useState, type FormEvent } from 'react';
import { Info, KeyRound, Pencil, Plus, Search, ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../lib/cn';
import { formatDate, formatNumber, normalizeSearch } from '../../lib/format';
import { cleanErrors, hasErrors, validateEmail, type FormErrors } from '../../lib/validation';
import type {
  AdminPermission,
  AdminRole,
  AdminUser,
  AdminUserStatus,
} from '../../types';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/Primitives';
import { AdminPageHeader } from '../../components/admin/AdminUI';

const PERMISSION_OPTIONS: { key: AdminPermission; label: string }[] = [
  { key: 'dashboard', label: 'نمای کلی' },
  { key: 'reports', label: 'گزارش‌ها و تحلیل' },
  { key: 'products', label: 'محصولات' },
  { key: 'categories', label: 'دسته‌بندی‌ها' },
  { key: 'brands', label: 'برندها' },
  { key: 'inventory', label: 'موجودی' },
  { key: 'orders', label: 'سفارش‌ها' },
  { key: 'quotations', label: 'استعلام‌ها' },
  { key: 'customers', label: 'مشتریان' },
  { key: 'content', label: 'مقالات' },
  { key: 'banners', label: 'بنرها' },
  { key: 'users', label: 'کاربران و نقش‌ها' },
  { key: 'settings', label: 'تنظیمات' },
];

const ALL_PERMISSIONS: AdminPermission[] = PERMISSION_OPTIONS.map((option) => option.key);

const PERMISSION_LABELS = Object.fromEntries(
  PERMISSION_OPTIONS.map((option) => [option.key, option.label]),
) as Record<AdminPermission, string>;

const USER_STATUS_META: Record<AdminUserStatus, { label: string; className: string }> = {
  active: { label: 'فعال', className: 'badge-success' },
  invited: { label: 'دعوت‌شده', className: 'badge-warning' },
  suspended: { label: 'معلق', className: 'badge-danger' },
};

const USER_STATUSES: AdminUserStatus[] = ['active', 'invited', 'suspended'];

interface UserForm {
  name: string;
  username: string;
  email: string;
  roleId: string;
  status: AdminUserStatus;
}

interface RoleForm {
  name: string;
  description: string;
  permissions: AdminPermission[];
}

export default function AdminUsers() {
  const { db, saveAdminUser, deleteAdminUser, saveAdminRole, deleteAdminRole } = useData();
  const toast = useToast();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AdminUserStatus>('all');

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [userForm, setUserForm] = useState<UserForm>({ name: '', username: '', email: '', roleId: '', status: 'active' });
  const [userErrors, setUserErrors] = useState<FormErrors>({});
  const [deleteUserTarget, setDeleteUserTarget] = useState<AdminUser | null>(null);

  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<AdminRole | null>(null);
  const [roleForm, setRoleForm] = useState<RoleForm>({ name: '', description: '', permissions: ['dashboard'] });
  const [roleErrors, setRoleErrors] = useState<FormErrors>({});
  const [deleteRoleTarget, setDeleteRoleTarget] = useState<AdminRole | null>(null);

  const roleName = (roleId: string) => db.adminRoles.find((role) => role.id === roleId)?.name ?? 'بدون نقش';
  const roleUserCount = (roleId: string) => db.adminUsers.filter((user) => user.roleId === roleId).length;

  const filteredUsers = useMemo(() => {
    const q = normalizeSearch(query);
    return db.adminUsers
      .slice()
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .filter((user) => {
        if (roleFilter !== 'all' && user.roleId !== roleFilter) return false;
        if (statusFilter !== 'all' && user.status !== statusFilter) return false;
        if (!q) return true;
        return normalizeSearch(`${user.name} ${user.username} ${user.email} ${roleName(user.roleId)}`).includes(q);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db.adminUsers, db.adminRoles, query, roleFilter, statusFilter]);

  const hasUserFilters = Boolean(query.trim()) || roleFilter !== 'all' || statusFilter !== 'all';

  const clearUserFilters = () => {
    setQuery('');
    setRoleFilter('all');
    setStatusFilter('all');
  };

  const openAddUser = () => {
    setEditingUser(null);
    setUserForm({ name: '', username: '', email: '', roleId: db.adminRoles[0]?.id ?? '', status: 'active' });
    setUserErrors({});
    setUserModalOpen(true);
  };

  const openEditUser = (user: AdminUser) => {
    setEditingUser(user);
    setUserForm({ name: user.name, username: user.username, email: user.email, roleId: user.roleId, status: user.status });
    setUserErrors({});
    setUserModalOpen(true);
  };

  const updateUserField = <K extends keyof UserForm>(field: K, value: UserForm[K]) => {
    setUserForm((prev) => ({ ...prev, [field]: value }));
    setUserErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleUserSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: FormErrors = {};
    const username = userForm.username.trim().toLowerCase();
    const email = userForm.email.trim().toLowerCase();
    if (userForm.name.trim().length < 3) next.name = 'نام و نام خانوادگی را کامل وارد کنید (حداقل ۳ کاراکتر).';
    if (!/^[a-z0-9._-]{3,24}$/.test(username)) {
      next.username = 'نام کاربری باید ۳ تا ۲۴ کاراکتر انگلیسی (حروف کوچک، رقم، نقطه، خط تیره) باشد.';
    } else if (db.adminUsers.some((user) => user.username.toLowerCase() === username && user.id !== editingUser?.id)) {
      next.username = 'این نام کاربری قبلاً ثبت شده است.';
    }
    const emailError = validateEmail(email, true);
    if (emailError) next.email = emailError;
    else if (db.adminUsers.some((user) => user.email.toLowerCase() === email && user.id !== editingUser?.id)) {
      next.email = 'این ایمیل قبلاً برای کاربر دیگری ثبت شده است.';
    }
    if (!db.adminRoles.some((role) => role.id === userForm.roleId)) next.roleId = 'نقش کاربر را انتخاب کنید.';
    const cleaned = cleanErrors(next);
    if (hasErrors(cleaned)) {
      setUserErrors(cleaned);
      return;
    }
    const saved = saveAdminUser({
      id: editingUser?.id,
      name: userForm.name.trim(),
      username,
      email,
      roleId: userForm.roleId,
      status: userForm.status,
    });
    toast.success(editingUser ? `اطلاعات کاربر «${saved.name}» ویرایش شد.` : `کاربر «${saved.name}» اضافه شد.`);
    setUserModalOpen(false);
    setEditingUser(null);
  };

  const handleDeleteUser = () => {
    if (!deleteUserTarget) return;
    const result = deleteAdminUser(deleteUserTarget.id);
    if (!result.ok) {
      toast.error(result.message ?? 'حذف کاربر ممکن نیست.');
      setDeleteUserTarget(null);
      return;
    }
    toast.success(`کاربر «${deleteUserTarget.name}» حذف شد.`);
    setDeleteUserTarget(null);
  };

  const openAddRole = () => {
    setEditingRole(null);
    setRoleForm({ name: '', description: '', permissions: ['dashboard'] });
    setRoleErrors({});
    setRoleModalOpen(true);
  };

  const openEditRole = (role: AdminRole) => {
    setEditingRole(role);
    setRoleForm({ name: role.name, description: role.description, permissions: role.permissions.slice() });
    setRoleErrors({});
    setRoleModalOpen(true);
  };

  const togglePermission = (permission: AdminPermission) => {
    setRoleForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter((item) => item !== permission)
        : [...prev.permissions, permission],
    }));
    setRoleErrors((prev) => ({ ...prev, permissions: '' }));
  };

  const handleRoleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: FormErrors = {};
    const name = roleForm.name.trim();
    if (name.length < 3) next.name = 'نام نقش را کامل وارد کنید (حداقل ۳ کاراکتر).';
    else if (db.adminRoles.some((role) => role.name.trim() === name && role.id !== editingRole?.id)) {
      next.name = 'نقشی با این نام قبلاً ثبت شده است.';
    }
    if (roleForm.description.trim().length < 5) next.description = 'توضیح کوتاه نقش را وارد کنید (حداقل ۵ کاراکتر).';
    const isSuper = editingRole?.id === 'role-super';
    const permissions = isSuper ? ALL_PERMISSIONS : roleForm.permissions;
    if (!isSuper && permissions.length === 0) next.permissions = 'حداقل یک دسترسی برای این نقش انتخاب کنید.';
    const cleaned = cleanErrors(next);
    if (hasErrors(cleaned)) {
      setRoleErrors(cleaned);
      return;
    }
    const saved = saveAdminRole({
      id: editingRole?.id,
      name,
      description: roleForm.description.trim(),
      permissions,
    });
    toast.success(editingRole ? `نقش «${saved.name}» ویرایش شد.` : `نقش «${saved.name}» اضافه شد.`);
    setRoleModalOpen(false);
    setEditingRole(null);
  };

  const handleDeleteRole = () => {
    if (!deleteRoleTarget) return;
    const result = deleteAdminRole(deleteRoleTarget.id);
    if (!result.ok) {
      toast.error(result.message ?? 'حذف نقش ممکن نیست.');
      setDeleteRoleTarget(null);
      return;
    }
    toast.success(`نقش «${deleteRoleTarget.name}» حذف شد.`);
    setDeleteRoleTarget(null);
  };

  const isSuperRole = editingRole?.id === 'role-super';

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="کاربران و سطوح دسترسی"
        description="کاربران پنل و نقش‌های مدیریتی را تعریف کنید و برای هر نقش مشخص کنید به کدام بخش‌ها دسترسی داشته باشد."
      />

      <p className="admin-tile flex items-start gap-2.5 px-4 py-3 text-[11px] leading-6 text-muted">
        <Info className="mt-1 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
        <span>
          <strong className="font-bold text-ink">داده نمایشی:</strong> ورود پنل در این نسخه فقط با حساب <span className="font-mono" dir="ltr">admin / admin123</span> انجام می‌شود و کاربران و نقش‌های زیر در احراز هویت فعلی اعمال نمی‌شوند. در محیط عملیاتی، احراز هویت و کنترل دسترسی باید در بک‌اند (مثلاً Supabase Auth و RLS) پیاده‌سازی شود.
        </span>
      </p>

      <section className="space-y-4" aria-labelledby="admin-users-title">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 id="admin-users-title" className="flex items-center gap-2 text-[14px] font-black text-navy">
              <Users className="h-4 w-4 text-muted" aria-hidden="true" />
              کاربران پنل
            </h3>
            <p className="mt-1 text-[11.5px] text-muted">
              {formatNumber(db.adminUsers.length)} کاربر · {formatNumber(db.adminUsers.filter((user) => user.status === 'active').length)} فعال
            </p>
          </div>
          <button type="button" onClick={openAddUser} className="btn btn-accent btn-sm self-start sm:self-auto">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            افزودن کاربر
          </button>
        </div>

        <div className="card p-3.5">
          <div className="grid gap-2.5 md:grid-cols-[1.5fr_1fr_1fr]">
            <label className="relative">
              <span className="sr-only">جستجوی کاربر</span>
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="input h-11 pr-10 text-[12.5px]"
                placeholder="جستجو با نام، نام کاربری، ایمیل یا نقش…"
              />
            </label>
            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="select h-11 text-[12.5px]"
              aria-label="فیلتر نقش کاربر"
            >
              <option value="all">همه نقش‌ها</option>
              {db.adminRoles.map((role) => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as 'all' | AdminUserStatus)}
              className="select h-11 text-[12.5px]"
              aria-label="فیلتر وضعیت کاربر"
            >
              <option value="all">همه وضعیت‌ها</option>
              {USER_STATUSES.map((status) => (
                <option key={status} value={status}>{USER_STATUS_META[status].label}</option>
              ))}
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-navy/[0.06] pt-3 text-[11.5px] text-muted">
            <span>
              نمایش <strong className="font-bold text-ink">{formatNumber(filteredUsers.length)}</strong> از {formatNumber(db.adminUsers.length)} کاربر
            </span>
            {hasUserFilters ? (
              <button type="button" onClick={clearUserFilters} className="font-semibold text-accent-700 hover:text-accent-800">
                حذف فیلترها
              </button>
            ) : null}
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <EmptyState
            icon={<Search className="h-6 w-6" aria-hidden="true" />}
            title="کاربری با این مشخصات پیدا نشد"
            description="عبارت جستجو یا فیلترهای نقش و وضعیت را تغییر دهید."
            action={
              <button type="button" onClick={clearUserFilters} className="btn btn-navy">
                حذف فیلترها
              </button>
            }
          />
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table min-w-[920px]">
              <thead>
                <tr>
                  <th>کاربر</th>
                  <th>ایمیل</th>
                  <th>نقش</th>
                  <th>وضعیت</th>
                  <th>آخرین ورود</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => {
                  const statusMeta = USER_STATUS_META[user.status];
                  const isProtected = user.username === 'admin';
                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-navy/5 text-[12px] font-black text-navy" aria-hidden="true">
                            {user.name.slice(0, 1)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-bold text-ink">{user.name}</p>
                            <p className="mt-0.5 font-mono text-[10.5px] text-muted" dir="ltr">@{user.username}</p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[220px] truncate text-[11.5px] text-muted" dir="ltr">{user.email}</td>
                      <td>
                        <span className={cn('badge', user.roleId === 'role-super' ? 'badge-accent' : 'badge-navy')}>
                          {roleName(user.roleId)}
                        </span>
                      </td>
                      <td>
                        <span className={cn('badge', statusMeta.className)}>{statusMeta.label}</span>
                      </td>
                      <td className="whitespace-nowrap text-[11.5px] text-muted">
                        {user.lastLoginAt ? formatDate(user.lastLoginAt) : 'هنوز وارد نشده'}
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <button type="button" onClick={() => openEditUser(user)} className="btn btn-outline btn-sm px-2.5">
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            ویرایش
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteUserTarget(user)}
                            disabled={isProtected}
                            className="icon-btn h-9 w-9 text-danger-600 hover:bg-danger-50 hover:text-danger-700 disabled:cursor-not-allowed disabled:opacity-35"
                            aria-label={`حذف کاربر ${user.name}`}
                            title={isProtected ? 'حساب مدیر اصلی نمایشی (admin) قابل حذف نیست' : 'حذف کاربر'}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-4" aria-labelledby="admin-roles-title">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 id="admin-roles-title" className="flex items-center gap-2 text-[14px] font-black text-navy">
              <KeyRound className="h-4 w-4 text-muted" aria-hidden="true" />
              نقش‌ها و سطوح دسترسی
            </h3>
            <p className="mt-1 text-[11.5px] text-muted">
              {formatNumber(db.adminRoles.length)} نقش تعریف‌شده · نقش‌های سیستمی قابل حذف نیستند
            </p>
          </div>
          <button type="button" onClick={openAddRole} className="btn btn-outline btn-sm self-start sm:self-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            افزودن نقش
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {db.adminRoles.map((role) => (
            <article key={role.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-navy/5 text-navy">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h4 className="flex flex-wrap items-center gap-2 text-[13.5px] font-black text-navy">
                      {role.name}
                      {role.isSystem ? <span className="badge badge-muted">سیستمی</span> : <span className="badge badge-accent">سفارشی</span>}
                    </h4>
                    <p className="mt-1 text-[11px] leading-5 text-muted">{role.description}</p>
                  </div>
                </div>
                <span className="badge badge-navy shrink-0">{formatNumber(role.permissions.length)} دسترسی</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {role.permissions.slice(0, 6).map((permission) => (
                  <span key={permission} className="rounded-full border border-white/65 bg-white/55 px-2.5 py-1 text-[10px] font-medium text-ink/80">
                    {PERMISSION_LABELS[permission] ?? permission}
                  </span>
                ))}
                {role.permissions.length > 6 ? (
                  <span className="rounded-full bg-navy/5 px-2.5 py-1 text-[10px] font-semibold text-navy">
                    +{formatNumber(role.permissions.length - 6)} مورد دیگر
                  </span>
                ) : null}
                {role.permissions.length === 0 ? <span className="text-[10.5px] text-muted">بدون دسترسی</span> : null}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-navy/[0.06] pt-4">
                <span className="text-[10.5px] text-muted">{formatNumber(roleUserCount(role.id))} کاربر با این نقش</span>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => openEditRole(role)} className="btn btn-outline btn-sm px-2.5">
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    ویرایش دسترسی‌ها
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteRoleTarget(role)}
                    disabled={role.isSystem}
                    className="icon-btn h-9 w-9 text-danger-600 hover:bg-danger-50 hover:text-danger-700 disabled:cursor-not-allowed disabled:opacity-35"
                    aria-label={`حذف نقش ${role.name}`}
                    title={role.isSystem ? 'نقش‌های سیستمی قابل حذف نیستند' : 'حذف نقش'}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Modal
        open={userModalOpen}
        onClose={() => {
          setUserModalOpen(false);
          setEditingUser(null);
        }}
        title={editingUser ? 'ویرایش کاربر' : 'افزودن کاربر جدید'}
        description="اطلاعات کاربر و نقش او را مشخص کنید. کاربر جدید در اولین ورود (در نسخه عملیاتی) فعال می‌شود."
        size="lg"
      >
        <form onSubmit={handleUserSubmit} noValidate className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="admin-user-name" className="label">
              نام و نام خانوادگی <span className="text-danger-500">*</span>
            </label>
            <input
              id="admin-user-name"
              type="text"
              value={userForm.name}
              onChange={(event) => updateUserField('name', event.target.value)}
              className="input"
              placeholder="مثلاً سارا مرادی"
              aria-invalid={Boolean(userErrors.name)}
            />
            {userErrors.name ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{userErrors.name}</p> : null}
          </div>
          <div>
            <label htmlFor="admin-user-username" className="label">
              نام کاربری <span className="text-danger-500">*</span>
            </label>
            <input
              id="admin-user-username"
              type="text"
              value={userForm.username}
              onChange={(event) => updateUserField('username', event.target.value)}
              className="input font-mono text-[12.5px]"
              placeholder="s.moradi"
              dir="ltr"
              disabled={editingUser?.username === 'admin'}
              aria-invalid={Boolean(userErrors.username)}
            />
            {editingUser?.username === 'admin' ? (
              <p className="mt-1.5 text-[10.5px] text-muted">نام کاربری حساب مدیر اصلی نمایشی قابل تغییر نیست.</p>
            ) : null}
            {userErrors.username ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">{userErrors.username}</p> : null}
          </div>
          <div>
            <label htmlFor="admin-user-email" className="label">
              ایمیل <span className="text-danger-500">*</span>
            </label>
            <input
              id="admin-user-email"
              type="email"
              value={userForm.email}
              onChange={(event) => updateUserField('email', event.target.value)}
              className="input"
              placeholder="name@wegiran.example"
              dir="ltr"
              aria-invalid={Boolean(userErrors.email)}
            />
            {userErrors.email ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{userErrors.email}</p> : null}
          </div>
          <div>
            <label htmlFor="admin-user-role" className="label">
              نقش <span className="text-danger-500">*</span>
            </label>
            <select
              id="admin-user-role"
              value={userForm.roleId}
              onChange={(event) => updateUserField('roleId', event.target.value)}
              className="select"
              aria-invalid={Boolean(userErrors.roleId)}
            >
              {db.adminRoles.map((role) => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
            {userErrors.roleId ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{userErrors.roleId}</p> : null}
          </div>
          <div>
            <label htmlFor="admin-user-status" className="label">وضعیت</label>
            <select
              id="admin-user-status"
              value={userForm.status}
              onChange={(event) => updateUserField('status', event.target.value as AdminUserStatus)}
              className="select"
            >
              {USER_STATUSES.map((status) => (
                <option key={status} value={status} disabled={editingUser?.username === 'admin' && status !== 'active'}>
                  {USER_STATUS_META[status].label}
                </option>
              ))}
            </select>
            {editingUser?.username === 'admin' ? (
              <p className="mt-1.5 text-[10.5px] text-muted">حساب مدیر اصلی نمایشی همیشه فعال است.</p>
            ) : null}
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-navy/[0.06] pt-4 sm:col-span-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                setUserModalOpen(false);
                setEditingUser(null);
              }}
              className="btn btn-outline"
            >
              انصراف
            </button>
            <button type="submit" className="btn btn-accent">
              {editingUser ? 'ذخیره تغییرات کاربر' : 'افزودن کاربر'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteUserTarget)}
        onClose={() => setDeleteUserTarget(null)}
        title="حذف کاربر"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setDeleteUserTarget(null)} className="btn btn-outline btn-sm">
              انصراف
            </button>
            <button type="button" onClick={handleDeleteUser} className="btn btn-danger btn-sm">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              حذف کاربر
            </button>
          </>
        }
      >
        <p className="text-sm leading-7 text-muted">
          آیا از حذف کاربر «<strong className="font-bold text-ink">{deleteUserTarget?.name}</strong>» مطمئن هستید؟ این کاربر از فهرست کاربران پنل حذف می‌شود.
        </p>
      </Modal>

      <Modal
        open={roleModalOpen}
        onClose={() => {
          setRoleModalOpen(false);
          setEditingRole(null);
        }}
        title={editingRole ? 'ویرایش نقش و دسترسی‌ها' : 'افزودن نقش جدید'}
        description="نام نقش را مشخص کنید و بخش‌هایی که این نقش به آن‌ها دسترسی دارد را انتخاب کنید."
        size="lg"
      >
        <form onSubmit={handleRoleSubmit} noValidate className="grid gap-3.5">
          <div>
            <label htmlFor="admin-role-name" className="label">
              نام نقش <span className="text-danger-500">*</span>
            </label>
            <input
              id="admin-role-name"
              type="text"
              value={roleForm.name}
              onChange={(event) => {
                setRoleForm((prev) => ({ ...prev, name: event.target.value }));
                setRoleErrors((prev) => ({ ...prev, name: '' }));
              }}
              className="input"
              placeholder="مثلاً کارشناس انبار"
              aria-invalid={Boolean(roleErrors.name)}
            />
            {roleErrors.name ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{roleErrors.name}</p> : null}
          </div>

          <div>
            <label htmlFor="admin-role-description" className="label">
              توضیح نقش <span className="text-danger-500">*</span>
            </label>
            <textarea
              id="admin-role-description"
              value={roleForm.description}
              onChange={(event) => {
                setRoleForm((prev) => ({ ...prev, description: event.target.value }));
                setRoleErrors((prev) => ({ ...prev, description: '' }));
              }}
              className="textarea min-h-[4.5rem]"
              placeholder="این نقش چه وظایفی را در پنل پوشش می‌دهد؟"
              aria-invalid={Boolean(roleErrors.description)}
            />
            {roleErrors.description ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{roleErrors.description}</p> : null}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-ink/85">دسترسی‌ها</span>
              {isSuperRole ? (
                <span className="badge badge-accent">مدیر ارشد · همه دسترسی‌ها</span>
              ) : (
                <span className="text-[10.5px] text-muted">{formatNumber(roleForm.permissions.length)} مورد انتخاب شده</span>
              )}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {PERMISSION_OPTIONS.map((option) => {
                const checked = isSuperRole || roleForm.permissions.includes(option.key);
                return (
                  <label
                    key={option.key}
                    className={cn(
                      'flex cursor-pointer items-center gap-2.5 rounded-2xl border border-white/60 bg-white/45 px-3.5 py-2.5 text-[12px] font-medium text-ink transition-colors hover:bg-white/70',
                      isSuperRole && 'cursor-not-allowed opacity-80',
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={isSuperRole}
                      onChange={() => togglePermission(option.key)}
                      className="h-4 w-4 rounded border-line accent-navy"
                    />
                    {option.label}
                  </label>
                );
              })}
            </div>
            {isSuperRole ? (
              <p className="mt-2 text-[10.5px] leading-5 text-muted">نقش «مدیر ارشد» همیشه به همه بخش‌های پنل دسترسی دارد.</p>
            ) : null}
            {roleErrors.permissions ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{roleErrors.permissions}</p> : null}
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-navy/[0.06] pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                setRoleModalOpen(false);
                setEditingRole(null);
              }}
              className="btn btn-outline"
            >
              انصراف
            </button>
            <button type="submit" className="btn btn-accent">
              {editingRole ? 'ذخیره تغییرات نقش' : 'افزودن نقش'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteRoleTarget)}
        onClose={() => setDeleteRoleTarget(null)}
        title="حذف نقش"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setDeleteRoleTarget(null)} className="btn btn-outline btn-sm">
              انصراف
            </button>
            <button type="button" onClick={handleDeleteRole} className="btn btn-danger btn-sm">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              حذف نقش
            </button>
          </>
        }
      >
        <p className="text-sm leading-7 text-muted">
          آیا از حذف نقش «<strong className="font-bold text-ink">{deleteRoleTarget?.name}</strong>» مطمئن هستید؟
          {deleteRoleTarget && roleUserCount(deleteRoleTarget.id) > 0
            ? ` این نقش ${formatNumber(roleUserCount(deleteRoleTarget.id))} کاربر دارد؛ برای حذف، ابتدا نقش آن‌ها را تغییر دهید.`
            : ' این نقش به هیچ کاربری اختصاص ندارد و با حذف آن، دسترسی‌های تعریف‌شده‌اش هم حذف می‌شود.'}
        </p>
      </Modal>
    </div>
  );
}
