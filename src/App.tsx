import { useState, useMemo, useEffect } from 'react';
import {
  Home,
  Cog,
  LineChart,
  Shield,
  ShieldAlert,
  Users,
  Landmark,
  Wallet,
  Scale,
  BookOpen,
  Target,
  Sparkles,
  Bot,
  FileText,
  Settings,
  Search,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  ClipboardCheck,
  Network,
} from 'lucide-react';
import type { AuthUser, NavRoute, PlatformSnapshot, UserRole } from './types/banking';
import { apiFetch, setApiToken, setUnauthorizedHandler } from './lib/api';
import { AltaLogo, AgenticBankMark } from './components/BrandMarks';
import { LoginScreen } from './components/LoginScreen';
import { CopilotPanel } from './components/CopilotPanel';
import { ExecutiveCockpitView } from './components/views/ExecutiveCockpitView';
import { DynamicIfrrPanel } from './components/DynamicIfrrPanel';
import { OperationsView } from './components/views/OperationsView';
import { TreasuryView } from './components/views/TreasuryView';
import { CreditView } from './components/views/CreditView';
import { RiskView } from './components/views/RiskView';
import { CustomerView } from './components/views/CustomerView';
import { AgentWorkspaceView } from './components/views/AgentWorkspaceView';
import { FraudGraphView } from './components/views/FraudGraphView';
import { FinancialView, RegulatoryView, StrategicView } from './components/views/DomainViews';
import { KnowledgeView } from './components/views/KnowledgeView';
import { ReportsView } from './components/views/ReportsView';
import { AdminView } from './components/views/AdminView';
import { ScamDefenseView } from './components/views/ScamDefenseView';
import { TracesEvalsView } from './components/views/TracesEvalsView';
import { OntologyWorkflowView } from './components/views/OntologyWorkflowView';

const NAV_PRIMARY: { id: NavRoute; label: string; icon: typeof Home }[] = [
  { id: 'executive', label: 'Executive Cockpit', icon: Home },
  { id: 'operations', label: 'Operations Intelligence', icon: Cog },
  { id: 'financial', label: 'Financial Intelligence', icon: LineChart },
  { id: 'risk', label: 'Risk Intelligence', icon: Shield },
  { id: 'fraud', label: 'Fraud & Financial Crime', icon: ShieldAlert },
  { id: 'scam', label: 'Scam Defense', icon: ShieldCheck },
  { id: 'customer', label: 'Customer Intelligence', icon: Users },
  { id: 'credit', label: 'Credit Intelligence', icon: Landmark },
  { id: 'treasury', label: 'Treasury Intelligence', icon: Wallet },
  { id: 'regulatory', label: 'Regulatory Intelligence', icon: Scale },
  { id: 'knowledge', label: 'Knowledge Intelligence', icon: BookOpen },
  { id: 'strategic', label: 'Strategic Intelligence', icon: Target },
];

const NAV_SECONDARY: { id: NavRoute; label: string; icon: typeof Home }[] = [
  { id: 'copilot', label: 'Agentic Copilot', icon: Sparkles },
  { id: 'agents', label: 'Agent Management', icon: Bot },
  { id: 'traces', label: 'Traces & Evals', icon: ClipboardCheck },
  { id: 'ontology', label: 'Ontology & Workflows', icon: Network },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'admin', label: 'Platform Administration', icon: Settings },
];

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [snapshot, setSnapshot] = useState<PlatformSnapshot | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [route, setRoute] = useState<NavRoute>('executive');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copilotDocked, setCopilotDocked] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: 'info' | 'success' | 'danger' } | null>(null);

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      setUser(null);
      setSnapshot(null);
      setProfileOpen(false);
      setNotifOpen(false);
      setAuthError(message || 'Your session expired. Please sign in again.');
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  function showToast(message: string, tone: 'info' | 'success' | 'danger' = 'info') {
    setToast({ message, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4200);
  }

  async function handleLogin(role: UserRole) {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const loginRes = await apiFetch<{ token: string; user: AuthUser }>('/api/auth/demo', {
        method: 'POST',
        body: JSON.stringify({ role }),
      });
      setApiToken(loginRes.token);
      const boot = await apiFetch<{ user: AuthUser; snapshot: PlatformSnapshot }>('/api/bootstrap');
      setUser(boot.user);
      setSnapshot(boot.snapshot);
      setRoute('executive');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout network hiccup
    }
    setApiToken(null);
    setUser(null);
    setSnapshot(null);
    setProfileOpen(false);
  }

  async function refreshBootstrap() {
    try {
      const boot = await apiFetch<{ user: AuthUser; snapshot: PlatformSnapshot }>('/api/bootstrap');
      setSnapshot(boot.snapshot);
    } catch {
      // Keep current state on background refresh failure
    }
  }

  const searchResults = useMemo(() => {
    if (!snapshot || !searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    const results: { label: string; sub: string; route: NavRoute }[] = [];

    for (const a of snapshot.agents) {
      if (a.name.toLowerCase().includes(q) || a.domain.toLowerCase().includes(q)) {
        results.push({ label: a.name, sub: `Agent · ${a.domain}`, route: 'agents' });
      }
    }
    for (const e of snapshot.exceptions) {
      if (e.description.toLowerCase().includes(q) || e.ref.toLowerCase().includes(q)) {
        results.push({ label: e.description, sub: `Exception · ${e.ref}`, route: 'operations' });
      }
    }
    for (const f of snapshot.fraudAlerts) {
      if (f.title.toLowerCase().includes(q) || f.entityName.toLowerCase().includes(q)) {
        results.push({ label: f.title, sub: `AML Alert · ${f.caseId}`, route: 'fraud' });
      }
    }
    for (const d of snapshot.documents) {
      if (d.title.toLowerCase().includes(q) || d.category.toLowerCase().includes(q)) {
        results.push({ label: d.title, sub: `Knowledge · ${d.category}`, route: 'knowledge' });
      }
    }
    for (const b of snapshot.branches) {
      if (b.name.toLowerCase().includes(q)) {
        results.push({ label: b.name, sub: `Branch · ${b.profitability}% ROE`, route: 'financial' });
      }
    }
    return results.slice(0, 7);
  }, [snapshot, searchQuery]);

  if (!user || !snapshot) {
    return <LoginScreen onLogin={handleLogin} loading={authLoading} error={authError} />;
  }

  const pendingApprovalsCount = snapshot.approvals.filter((a) => a.status === 'Pending').length;
  const openFraudCount = snapshot.fraudAlerts.filter((f) => f.status === 'Open' || f.status === 'Investigating').length;
  const totalNotifications = pendingApprovalsCount + (openFraudCount > 0 ? 1 : 0);

  const showDockedCopilot = route === 'executive' && copilotDocked;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#061832] via-[#092042] to-[#071830] text-slate-200 select-none">
      {/* Brand Lockup matching mockup */}
      <div className="px-4 pt-4 pb-3 border-b border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <AltaLogo />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <AgenticBankMark light />
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto dark-scrollbar px-2.5 py-3 space-y-0.5">
        {NAV_PRIMARY.map((item) => {
          const Icon = item.icon;
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setRoute(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12.5px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#1D63D0] to-[#1769AA] text-white shadow-sm'
                  : 'text-slate-300/90 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}

        <div className="my-2.5 border-t border-white/10" />

        {NAV_SECONDARY.map((item) => {
          const Icon = item.icon;
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setRoute(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12.5px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#1D63D0] to-[#1769AA] text-white shadow-sm'
                  : 'text-slate-300/90 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${item.id === 'copilot' && !active ? 'text-sky-300' : ''}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom Governance Card */}
      <div className="p-3 border-t border-white/10">
        <button
          type="button"
          onClick={() => {
            setRoute('admin');
            setMobileMenuOpen(false);
          }}
          className="w-full text-left rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 p-3 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11.5px] font-semibold text-white">Synthetic Demo</div>
              <div className="text-[10.5px] text-emerald-300/90">
                {pendingApprovalsCount} pending approvals
              </div>
            </div>
          </div>
          <div className="mt-1.5 text-[10px] text-slate-400">
            ALTA Computec PLC
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-full flex overflow-hidden bg-[#F4F7FB]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[240px] shrink-0 h-full overflow-hidden">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[260px] h-full shadow-2xl">{sidebarContent}</div>
          <div className="flex-1 bg-slate-900/50" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header Bar strictly matching mockup */}
        <header className="h-[60px] shrink-0 bg-white border-b border-slate-200/90 px-4 sm:px-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-lg min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search customers, transactions, insights..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-full bg-[#F1F5FB] border border-slate-200/80 focus:bg-white focus:outline-none focus:border-[#3998E8]"
              />
              {searchOpen && searchQuery.trim() && (
                <div className="absolute left-0 right-0 top-11 z-40 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5">
                  {searchResults.length > 0 ? (
                    searchResults.map((res, i) => (
                      <button
                        key={i}
                        type="button"
                        onMouseDown={() => {
                          setRoute(res.route);
                          setSearchQuery('');
                          setSearchOpen(false);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex flex-col cursor-pointer"
                      >
                        <span className="text-xs font-semibold text-[#102F50] truncate">{res.label}</span>
                        <span className="text-[11px] text-slate-500">{res.sub}</span>
                      </button>
                    ))
                  ) : (
                    <div className="px-3.5 py-2 text-xs text-slate-500">No matches found.</div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {route === 'executive' && !copilotDocked && (
              <button
                type="button"
                onClick={() => setCopilotDocked(true)}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E9F2FD] text-[#1769AA] text-xs font-semibold hover:bg-[#D7E8FC] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Open Copilot
              </button>
            )}

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative p-2 rounded-full hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                <Bell className="w-[18px] h-[18px]" />
                {totalNotifications > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#C83D4B] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {totalNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-11 z-40 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl p-3 space-y-2">
                  <div className="text-xs font-bold text-[#102F50] px-1">Alerts &amp; Pending Actions</div>
                  {snapshot.approvals
                    .filter((a) => a.status === 'Pending')
                    .map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setRoute('admin');
                          setNotifOpen(false);
                        }}
                        className="w-full text-left p-2 rounded-lg hover:bg-slate-50 text-xs cursor-pointer"
                      >
                        <div className="font-semibold text-[#182536]">{a.title}</div>
                        <div className="text-[11px] text-slate-500">{a.domain} · {a.createdAt}</div>
                      </button>
                    ))}
                  <button
                    type="button"
                    onClick={() => {
                      setRoute('fraud');
                      setNotifOpen(false);
                    }}
                    className="w-full text-left p-2 rounded-lg hover:bg-slate-50 text-xs border-t border-slate-100 cursor-pointer"
                  >
                    <div className="font-semibold text-[#C83D4B]">{openFraudCount} active AML / Fraud case(s)</div>
                    <div className="text-[11px] text-slate-500">Review Bluestone CBS entity graph</div>
                  </button>
                </div>
              )}
            </div>

            <div className="h-6 w-px bg-slate-200 hidden sm:block" />

            {/* User Profile */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-slate-200"
                />
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-xs font-bold text-[#102F50] whitespace-nowrap">{user.name}</div>
                  <div className="text-[10.5px] text-slate-500 whitespace-nowrap">{user.role}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 z-40 w-56 bg-white rounded-xl border border-slate-200 shadow-xl py-1.5 text-xs">
                  <div className="px-3.5 py-2 border-b border-slate-100">
                    <div className="font-semibold text-[#102F50]">{user.name}</div>
                    <div className="text-[11px] text-slate-500">{user.title}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRoute('admin');
                      setProfileOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-slate-50 text-slate-700 cursor-pointer"
                  >
                    Audit Trail &amp; Settings
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-3.5 py-2 hover:bg-rose-50 text-[#C83D4B] flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out / Switch Role
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Workspace + Optional Right Docked Copilot */}
        <div className="flex-1 flex overflow-hidden">
          <main className="flex-1 overflow-y-auto p-4 sm:p-5 min-w-0">
            {route === 'executive' && (
              <ExecutiveCockpitView
                snapshot={snapshot}
                onNavigate={setRoute}
                onProposalCreated={refreshBootstrap}
                onToast={showToast}
              />
            )}
            {route === 'operations' && (
              <OperationsView
                snapshot={snapshot}
                onExceptionsChange={(exceptions) => setSnapshot((s) => (s ? { ...s, exceptions } : s))}
                onAuditRefresh={refreshBootstrap}
              />
            )}
            {route === 'financial' && <FinancialView snapshot={snapshot} />}
            {route === 'risk' && <RiskView snapshot={snapshot} />}
            {route === 'fraud' && (
              <FraudGraphView
                snapshot={snapshot}
                onFraudUpdate={(fraudAlerts) => setSnapshot((s) => (s ? { ...s, fraudAlerts } : s))}
                onAuditRefresh={refreshBootstrap}
              />
            )}
            {route === 'scam' && (
              <ScamDefenseView
                onFraudUpdate={(fraudAlerts, auditLogs) =>
                  setSnapshot((s) => (s ? { ...s, fraudAlerts, auditLogs } : s))
                }
                onApprovalsUpdate={(approvals, auditLogs) =>
                  setSnapshot((s) => (s ? { ...s, approvals, auditLogs } : s))
                }
                onToast={showToast}
              />
            )}
            {route === 'customer' && <CustomerView snapshot={snapshot} />}
            {route === 'credit' && (
              <CreditView snapshot={snapshot} onAuditRefresh={refreshBootstrap} />
            )}
            {route === 'treasury' && <TreasuryView snapshot={snapshot} />}
            {route === 'regulatory' && <RegulatoryView snapshot={snapshot} />}
            {route === 'knowledge' && (
              <KnowledgeView
                snapshot={snapshot}
                onDocumentsChange={(documents) => setSnapshot((s) => (s ? { ...s, documents } : s))}
                onAuditRefresh={refreshBootstrap}
              />
            )}
            {route === 'strategic' && (
              <StrategicView snapshot={snapshot} onNavigate={setRoute} />
            )}
            {route === 'copilot' && (
              <div className="space-y-3">
                <DynamicIfrrPanel
                  domain="copilot"
                  onProposalCreated={refreshBootstrap}
                  onToast={showToast}
                />
                <CopilotPanel
                  user={user}
                  messages={snapshot.copilotMessages}
                  onMessagesUpdate={(copilotMessages) =>
                    setSnapshot((s) => (s ? { ...s, copilotMessages } : s))
                  }
                  onAuditRefresh={refreshBootstrap}
                  mode="full"
                  onNavigate={setRoute}
                />
              </div>
            )}
            {route === 'agents' && (
              <AgentWorkspaceView
                snapshot={snapshot}
                onAgentsChange={(agents) => setSnapshot((s) => (s ? { ...s, agents } : s))}
                onAuditRefresh={refreshBootstrap}
              />
            )}
            {route === 'traces' && (
              <TracesEvalsView
                onAuditUpdate={(auditLogs) => setSnapshot((s) => (s ? { ...s, auditLogs } : s))}
                onToast={showToast}
              />
            )}
            {route === 'ontology' && (
              <OntologyWorkflowView
                onAuditUpdate={(auditLogs) => setSnapshot((s) => (s ? { ...s, auditLogs } : s))}
                onToast={showToast}
              />
            )}
            {route === 'reports' && (
              <ReportsView
                snapshot={snapshot}
                onReportsChange={(reports) => setSnapshot((s) => (s ? { ...s, reports } : s))}
                onAuditRefresh={refreshBootstrap}
              />
            )}
            {route === 'admin' && (
              <AdminView
                snapshot={snapshot}
                onApprovalsChange={(approvals) => setSnapshot((s) => (s ? { ...s, approvals } : s))}
                onConnectorsChange={(connectors) => setSnapshot((s) => (s ? { ...s, connectors } : s))}
                onModulesChange={(modules) => setSnapshot((s) => (s ? { ...s, modules } : s))}
                onAuditRefresh={refreshBootstrap}
              />
            )}
          </main>

          {/* Docked Right Copilot Panel on Executive Cockpit */}
          {showDockedCopilot && (
            <aside className="hidden xl:flex w-[320px] shrink-0 p-4 pl-0 h-full overflow-hidden">
              <div className="w-full h-full">
                <CopilotPanel
                  user={user}
                  messages={snapshot.copilotMessages}
                  onMessagesUpdate={(copilotMessages) =>
                    setSnapshot((s) => (s ? { ...s, copilotMessages } : s))
                  }
                  onAuditRefresh={refreshBootstrap}
                  mode="docked"
                  onToggleExpand={() => setRoute('copilot')}
                  onCollapse={() => setCopilotDocked(false)}
                  onNavigate={setRoute}
                />
              </div>
            </aside>
          )}
        </div>
      </div>

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl border px-4 py-2.5 text-xs font-semibold shadow-lg ${
            toast.tone === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : toast.tone === 'danger'
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-slate-200 bg-white text-slate-800'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
