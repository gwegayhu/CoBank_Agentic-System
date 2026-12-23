import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  KeyRound,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from 'lucide-react';
import type {
  ApprovalItem,
  AuditChainStatus,
  AuthUser,
  ConnectorRecord,
  ModuleLicense,
  PlatformSnapshot,
  UserRole,
} from '../../types/banking';
import { apiFetch } from '../../lib/api';
import { PageHeader } from '../ui/DesignSystem';

interface DepartmentDef {
  id: string;
  name: string;
  defaultRole: UserRole;
}

interface Props {
  currentUser: AuthUser;
  snapshot: PlatformSnapshot;
  onApprovalsChange: (approvals: ApprovalItem[]) => void;
  onConnectorsChange: (connectors: ConnectorRecord[]) => void;
  onModulesChange: (modules: ModuleLicense[]) => void;
  onAuditRefresh: () => void;
}

const ROLE_OPTIONS: UserRole[] = [
  'Executive (CEO Office)',
  'Operations Officer',
  'Risk & Compliance Officer',
  'Platform Administrator',
];

export function AdminView({
  currentUser,
  snapshot,
  onApprovalsChange,
  onConnectorsChange,
  onModulesChange,
  onAuditRefresh,
}: Props) {
  const [tab, setTab] = useState<'approvals' | 'users' | 'connectors' | 'modules' | 'audit'>('approvals');
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [chainStatus, setChainStatus] = useState<AuditChainStatus | null>(null);
  const [verifyingChain, setVerifyingChain] = useState(false);
  const [approvalError, setApprovalError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // User accounts state
  const isPlatformAdmin = currentUser.role === 'Platform Administrator';
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [departments, setDepartments] = useState<DepartmentDef[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [newFullName, setNewFullName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDepartment, setNewDepartment] = useState('Operations & Reconciliation');
  const [newTitle, setNewTitle] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('Operations Officer');

  // Self password change state
  const [ownCurrentPw, setOwnCurrentPw] = useState('');
  const [ownNewPw, setOwnNewPw] = useState('');
  const [changingOwnPw, setChangingOwnPw] = useState(false);

  async function loadUsers() {
    if (!isPlatformAdmin) return;
    setLoadingUsers(true);
    setActionError(null);
    try {
      const res = await apiFetch<{ users: AuthUser[]; departments: DepartmentDef[] }>('/api/admin/users');
      setUsers(res.users);
      setDepartments(res.departments);
      if (res.departments.length > 0 && !res.departments.some((d) => d.name === newDepartment)) {
        setNewDepartment(res.departments[0].name);
        setNewRole(res.departments[0].defaultRole);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to load user accounts.');
    } finally {
      setLoadingUsers(false);
    }
  }

  useEffect(() => {
    if (tab === 'users' && isPlatformAdmin) {
      loadUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, isPlatformAdmin]);

  async function handleCreateUser(e: FormEvent) {
    e.preventDefault();
    setActionError(null);
    setActionSuccess(null);
    setCreatingUser(true);
    try {
      const res = await apiFetch<{ user: AuthUser; users: AuthUser[] }>('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          fullName: newFullName,
          username: newUsername,
          password: newPassword,
          phone: newPhone,
          email: newEmail,
          department: newDepartment,
          title: newTitle || undefined,
          role: newRole,
        }),
      });
      setUsers(res.users);
      setActionSuccess(`Account created for ${res.user.name} (${res.user.username}).`);
      setNewFullName('');
      setNewUsername('');
      setNewPassword('');
      setNewPhone('');
      setNewEmail('');
      setNewTitle('');
      setShowCreateForm(false);
      onAuditRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to create user account.');
    } finally {
      setCreatingUser(false);
    }
  }

  async function handleToggleUserActive(u: AuthUser) {
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await apiFetch<{ user: AuthUser; users: AuthUser[] }>(`/api/admin/users/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: u.active === false }),
      });
      setUsers(res.users);
      setActionSuccess(`${res.user.name} is now ${res.user.active ? 'active' : 'deactivated'}.`);
      onAuditRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update user status.');
    }
  }

  async function handleResetPassword(userId: string) {
    setActionError(null);
    setActionSuccess(null);
    if (resetPasswordValue.length < 8) {
      setActionError('Replacement password must be at least 8 characters.');
      return;
    }
    try {
      const res = await apiFetch<{ user: AuthUser; users: AuthUser[] }>(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify({ password: resetPasswordValue }),
      });
      setUsers(res.users);
      setResetTargetId(null);
      setResetPasswordValue('');
      setActionSuccess(`Password updated for ${res.user.name}.`);
      onAuditRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to reset password.');
    }
  }

  async function handleDeleteUser(userId: string) {
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await apiFetch<{ ok: boolean; users: AuthUser[] }>(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });
      setUsers(res.users);
      setDeleteConfirmId(null);
      setActionSuccess('User account deleted.');
      onAuditRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete user account.');
    }
  }

  async function handleChangeOwnPassword(e: FormEvent) {
    e.preventDefault();
    setActionError(null);
    setActionSuccess(null);
    if (ownNewPw.length < 8) {
      setActionError('New password must be at least 8 characters.');
      return;
    }
    setChangingOwnPw(true);
    try {
      await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: ownCurrentPw,
          newPassword: ownNewPw,
        }),
      });
      setOwnCurrentPw('');
      setOwnNewPw('');
      setActionSuccess('Your password has been updated.');
      onAuditRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to change password.');
    } finally {
      setChangingOwnPw(false);
    }
  }

  async function decideApproval(id: string, decision: 'Approved' | 'Rejected') {
    setApprovalError(null);
    try {
      const res = await apiFetch<{ approvals: ApprovalItem[] }>(`/api/approvals/${id}/decide`, {
        method: 'POST',
        body: JSON.stringify({ decision }),
      });
      onApprovalsChange(res.approvals);
      onAuditRefresh();
    } catch (err) {
      setApprovalError(err instanceof Error ? err.message : 'Unable to record approval decision.');
    }
  }

  async function verifyChain() {
    setActionError(null);
    setVerifyingChain(true);
    try {
      const res = await apiFetch<{ chain: AuditChainStatus }>('/api/admin/audit-verify');
      setChainStatus(res.chain);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to verify audit hash chain.');
    } finally {
      setVerifyingChain(false);
    }
  }

  async function syncConnector(id: string) {
    setActionError(null);
    setSyncingId(id);
    try {
      const res = await apiFetch<{ connectors: ConnectorRecord[] }>(`/api/admin/connectors/${id}/sync`, {
        method: 'POST',
      });
      onConnectorsChange(res.connectors);
      onAuditRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to synchronize connector.');
    } finally {
      setSyncingId(null);
    }
  }

  async function toggleModule(mod: ModuleLicense) {
    setActionError(null);
    setTogglingId(mod.id);
    try {
      const res = await apiFetch<{ modules: ModuleLicense[] }>(`/api/admin/modules/${mod.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ enabled: !mod.enabled }),
      });
      onModulesChange(res.modules);
      onAuditRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update module state.');
    } finally {
      setTogglingId(null);
    }
  }

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      (u.username ?? '').toLowerCase().includes(q) ||
      (u.phone ?? '').toLowerCase().includes(q) ||
      u.department.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <PageHeader
        variant="hero"
        title="Platform Administration & Governance"
        subtitle="Department user accounts, maker-checker approvals, banking system connectors, module licensing, and immutable execution audit log"
      />

      <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/70 w-fit">
        {([
          ['approvals', `Approvals (${snapshot.approvals.filter((a) => a.status === 'Pending').length})`],
          ['users', 'User Accounts'],
          ['connectors', 'Banking Connectors'],
          ['modules', 'Module Licensing'],
          ['audit', 'Execution Audit Log'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setTab(key);
              setApprovalError(null);
              setActionError(null);
              setActionSuccess(null);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              tab === key ? 'bg-white text-[#1E153B] shadow-xs' : 'text-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {actionError && tab !== 'approvals' && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
          {actionError}
        </div>
      )}

      {actionSuccess && tab !== 'approvals' && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {actionSuccess}
        </div>
      )}

      {tab === 'approvals' && (
        <div className="space-y-3">
          {approvalError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
              {approvalError}
            </div>
          )}
          {snapshot.approvals.map((item) => (
            <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[11px] text-slate-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#5B32B0]" />
                  <span>{item.type} · {item.domain} · Requested by {item.requestedBy} · {item.createdAt}</span>
                </div>
                <div className="text-sm font-bold text-[#1E153B]">{item.title}</div>
                <p className="text-xs text-slate-600">{item.rationale}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {item.status === 'Pending' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => decideApproval(item.id, 'Approved')}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#16845B] hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => decideApproval(item.id, 'Rejected')}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-rose-50 hover:text-[#C83D4B] text-xs font-semibold cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </>
                ) : (
                  <span className={`text-xs font-bold ${item.status === 'Approved' ? 'text-[#16845B]' : 'text-[#C83D4B]'}`}>
                    {item.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-4">
          {/* My Account & Password Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[#1E153B]">My Account</div>
              <div className="text-xs text-slate-600">
                <span className="font-semibold text-[#1E153B]">{currentUser.name}</span>
                {currentUser.username ? ` · @${currentUser.username}` : ''}
                {currentUser.phone ? ` · ${currentUser.phone}` : ''}
                {` · ${currentUser.department} (${currentUser.role})`}
              </div>
            </div>
            <form onSubmit={handleChangeOwnPassword} className="flex flex-wrap items-center gap-2">
              <input
                type="password"
                autoComplete="current-password"
                value={ownCurrentPw}
                onChange={(e) => setOwnCurrentPw(e.target.value)}
                placeholder="Current password"
                required
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-[#1E153B] focus:outline-none focus:border-[#5B32B0]"
              />
              <input
                type="password"
                autoComplete="new-password"
                value={ownNewPw}
                onChange={(e) => setOwnNewPw(e.target.value)}
                placeholder="New password (8+ chars)"
                required
                minLength={8}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-[#1E153B] focus:outline-none focus:border-[#5B32B0]"
              />
              <button
                type="submit"
                disabled={changingOwnPw}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E153B] hover:bg-[#5B32B0] text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                {changingOwnPw ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

          {!isPlatformAdmin ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-600">
              Only Platform Administrators can view, create, or manage other department user accounts.
            </div>
          ) : (
            <div className="space-y-3">
              {/* Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name, username, phone, dept..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-[#1E153B] focus:outline-none focus:border-[#5B32B0]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={loadUsers}
                    disabled={loadingUsers}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingUsers ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#5B32B0] hover:bg-[#492593] text-white text-xs font-semibold cursor-pointer"
                  >
                    {showCreateForm ? <X className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                    {showCreateForm ? 'Cancel' : 'Create User Account'}
                  </button>
                </div>
              </div>

              {/* Create User Form */}
              {showCreateForm && (
                <form
                  onSubmit={handleCreateUser}
                  className="bg-white rounded-xl border border-[#5B32B0]/30 p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3"
                >
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={newFullName}
                      onChange={(e) => setNewFullName(e.target.value)}
                      placeholder="e.g. Abebe Kebede"
                      required
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#5B32B0]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Username *</label>
                    <input
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      placeholder="e.g. abebe.kebede"
                      required
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#5B32B0]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Password *</label>
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      required
                      minLength={8}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#5B32B0]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="+251 911 000 000"
                      required
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#5B32B0]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Department *</label>
                    <select
                      value={newDepartment}
                      onChange={(e) => {
                        const deptName = e.target.value;
                        setNewDepartment(deptName);
                        const found = departments.find((d) => d.name === deptName);
                        if (found) setNewRole(found.defaultRole);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:border-[#5B32B0]"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Access Role *</label>
                    <select
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:border-[#5B32B0]"
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Job Title</label>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Department Officer"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#5B32B0]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email (optional)</label>
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="name@agenticbank.example"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#5B32B0]"
                    />
                  </div>
                  <div className="md:col-span-2 lg:col-span-4 flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={creatingUser}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16845B] hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {creatingUser ? 'Saving...' : 'Save Account'}
                    </button>
                  </div>
                </form>
              )}

              {/* Users Table */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Full Name</th>
                      <th className="py-3 px-3 font-semibold">Username</th>
                      <th className="py-3 px-3 font-semibold">Phone Number</th>
                      <th className="py-3 px-3 font-semibold">Department</th>
                      <th className="py-3 px-3 font-semibold">Role</th>
                      <th className="py-3 px-3 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((u) => {
                      const isSelf = u.id === currentUser.id;
                      return (
                        <tr key={u.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4">
                            <div className="font-semibold text-[#1E153B]">{u.name}</div>
                            <div className="text-[10.5px] text-slate-400">{u.title}</div>
                          </td>
                          <td className="py-3 px-3 font-mono text-[11.5px] text-[#5B32B0]">
                            {u.username || '—'}
                          </td>
                          <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Phone className="w-3 h-3 text-slate-400" />
                              {u.phone || '—'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-slate-700">{u.department}</td>
                          <td className="py-3 px-3 text-slate-600">{u.role}</td>
                          <td className={`py-3 px-3 font-semibold ${u.active !== false ? 'text-[#16845B]' : 'text-slate-400'}`}>
                            {u.active !== false ? 'Active' : 'Disabled'}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {resetTargetId === u.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <input
                                  type="password"
                                  autoComplete="new-password"
                                  value={resetPasswordValue}
                                  onChange={(e) => setResetPasswordValue(e.target.value)}
                                  placeholder="New password"
                                  className="w-32 px-2 py-1 rounded border border-slate-300 text-[11px]"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleResetPassword(u.id)}
                                  className="px-2 py-1 rounded bg-[#16845B] text-white text-[11px] font-semibold cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setResetTargetId(null);
                                    setResetPasswordValue('');
                                  }}
                                  className="px-2 py-1 rounded border border-slate-200 text-slate-600 text-[11px] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : deleteConfirmId === u.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <span className="text-[11px] text-rose-700 font-medium">Delete?</span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUser(u.id)}
                                  className="px-2 py-1 rounded bg-[#C83D4B] text-white text-[11px] font-semibold cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirmId(null)}
                                  className="px-2 py-1 rounded border border-slate-200 text-slate-600 text-[11px] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setResetTargetId(u.id);
                                    setResetPasswordValue('');
                                    setDeleteConfirmId(null);
                                  }}
                                  title="Reset password"
                                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                                >
                                  <KeyRound className="w-3.5 h-3.5" />
                                </button>
                                {!isSelf && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleToggleUserActive(u)}
                                      title={u.active !== false ? 'Deactivate account' : 'Reactivate account'}
                                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                                    >
                                      {u.active !== false ? (
                                        <UserX className="w-3.5 h-3.5 text-amber-600" />
                                      ) : (
                                        <UserCheck className="w-3.5 h-3.5 text-[#16845B]" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setDeleteConfirmId(u.id);
                                        setResetTargetId(null);
                                      }}
                                      title="Delete account"
                                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 text-[#C83D4B] cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {!loadingUsers && filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-6 text-center text-slate-500">
                          No user accounts match your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'connectors' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Banking System</th>
                <th className="py-3 px-3 font-semibold">Protocol</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 px-3 font-semibold text-right">Records Synced</th>
                <th className="py-3 px-3 font-semibold">Schedule</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {snapshot.connectors.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#1E153B]">{c.name}</div>
                    <div className="text-[10.5px] font-mono text-slate-400">{c.endpointLabel}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-600">{c.mode}</td>
                  <td className={`py-3 px-3 font-semibold ${
                    c.status === 'Degraded' ? 'text-[#C83D4B]' : c.status === 'Paused' ? 'text-slate-400' : 'text-[#16845B]'
                  }`}>{c.status}</td>
                  <td className="py-3 px-3 text-right tabular-nums font-medium">{c.recordsSynced.toLocaleString()}</td>
                  <td className="py-3 px-3 text-slate-500">{c.schedule} · {c.lastSyncAt}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      disabled={syncingId === c.id}
                      onClick={() => syncConnector(c.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-medium cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${syncingId === c.id ? 'animate-spin' : ''}`} />
                      Sync
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'modules' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {snapshot.modules.map((mod) => (
            <div key={mod.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#1E153B]">{mod.name}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {mod.category} · {mod.tier} · {mod.activeAgents} agent(s)
                </div>
              </div>
              <button
                type="button"
                disabled={togglingId === mod.id}
                onClick={() => toggleModule(mod)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                  mod.enabled ? 'bg-emerald-50 text-[#16845B] border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200'
                }`}
              >
                {mod.enabled ? 'Active' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'audit' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
            <div>
              <div className="font-bold text-[#1E153B]">SHA-256 Append-Only Audit Chain</div>
              <div className="text-slate-500">
                {chainStatus
                  ? `${chainStatus.valid ? 'VALID INTEGRITY' : `BROKEN AT ${chainStatus.brokenAtId}`} · ${chainStatus.checkedCount} hash-chained entries (${chainStatus.legacyCount} pre-upgrade legacy) · Head: ${chainStatus.headHash}`
                  : 'Verify cryptographic continuity across every recorded agent and human action.'}
              </div>
            </div>
            <button
              type="button"
              onClick={verifyChain}
              disabled={verifyingChain}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E153B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5B32B0] disabled:opacity-60 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {verifyingChain ? 'Verifying...' : 'Verify Hash Chain'}
            </button>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Timestamp</th>
                  <th className="py-2.5 px-3 font-semibold">Execution</th>
                  <th className="py-2.5 px-3 font-semibold">Actor</th>
                  <th className="py-2.5 px-3 font-semibold">Action &amp; Area</th>
                  <th className="py-2.5 px-3 font-semibold">Detail</th>
                  <th className="py-2.5 px-3 font-semibold">SHA-256 Hash</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {snapshot.auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[#5B32B0] whitespace-nowrap">{log.executionId ?? '—'}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="font-semibold text-[#18182E]">{log.actor}</div>
                      <div className="text-[10.5px] text-slate-400">{log.role}</div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="font-mono text-[11px] text-slate-700">{log.action}</div>
                      <div className="text-[10.5px] text-slate-400">{log.domain}</div>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 max-w-sm">{log.detail}</td>
                    <td className="py-2.5 px-3 font-mono text-[10.5px] text-slate-400 whitespace-nowrap">
                      {log.hash ? `${log.hash.slice(0, 10)}…` : 'legacy'}
                    </td>
                    <td className={`py-2.5 px-4 text-right font-semibold whitespace-nowrap ${
                      log.outcome === 'Success' ? 'text-[#16845B]' : log.outcome === 'Flagged' || log.outcome === 'Denied' ? 'text-[#C83D4B]' : 'text-[#D99A25]'
                    }`}>
                      {log.outcome}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
