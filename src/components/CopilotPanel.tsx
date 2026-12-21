import { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  Maximize2,
  Minimize2,
  FileDown,
  CheckCircle2,
  ShieldAlert,
  Loader2,
  Bot,
} from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip } from 'recharts';
import type { AuthUser, CopilotMessage, NavRoute } from '../types/banking';
import { apiFetch } from '../lib/api';

interface CopilotPanelProps {
  user: AuthUser;
  messages: CopilotMessage[];
  onMessagesUpdate: (messages: CopilotMessage[]) => void;
  onAuditRefresh: () => void;
  mode: 'docked' | 'full';
  onToggleExpand?: () => void;
  onCollapse?: () => void;
  onNavigate?: (route: NavRoute) => void;
}

const QUICK_PROMPTS = [
  'Risk summary',
  'Reconciliation status',
  'Why is JPY FX exposure flagged?',
  'Explain top credit NPL drivers',
  'Summarize NBE/FXD/02/2026 policy',
];

const WORKFLOW_OPTIONS = [
  { id: '', label: 'Auto Plan' },
  { id: 'liquidity_deterioration_explanation', label: 'Liquidity Deterioration' },
  { id: 'npl_increase_analysis', label: 'NPL Increase Analysis' },
  { id: 'scam_surge_response', label: 'Scam Surge Response' },
  { id: 'month_end_close_readiness', label: 'Month-End Close' },
  { id: 'monthly_management_briefing', label: 'Monthly Mgmt Briefing' },
];

export function CopilotPanel({
  user,
  messages,
  onMessagesUpdate,
  onAuditRefresh,
  mode,
  onToggleExpand,
  onCollapse,
  onNavigate,
}: CopilotPanelProps) {
  const [input, setInput] = useState('');
  const [workflowTemplate, setWorkflowTemplate] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sending]);

  async function handleSend(text?: string) {
    const query = (text ?? input).trim();
    if (!query || sending) return;
    setError(null);
    setInput('');
    setSending(true);
    try {
      const res = await apiFetch<{
        message: CopilotMessage;
        messages: CopilotMessage[];
      }>('/api/copilot/chat', {
        method: 'POST',
        body: JSON.stringify({ prompt: query, workflowTemplate: workflowTemplate || null }),
      });
      onMessagesUpdate(res.messages);
      onAuditRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Copilot orchestrator.');
    } finally {
      setSending(false);
    }
  }

  function exportTranscript() {
    const text = messages
      .map(
        (m) =>
          `[${m.timestamp}] ${m.role === 'user' ? user.name : 'Agentic Bank Copilot'}${
            m.executionId ? ` (${m.executionId})` : ''
          }:\n${m.content}`
      )
      .join('\n\n---\n\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agentic-bank-copilot-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div
      className={
        mode === 'full'
          ? 'flex flex-col h-[calc(100vh-112px)] bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs'
          : 'flex flex-col h-full bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs'
      }
    >
      {/* Header matching mockup */}
      <div className="bg-gradient-to-r from-[#0B2A5B] via-[#124694] to-[#1D63D0] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-sky-200 shrink-0" />
          <span className="text-sm font-semibold tracking-tight truncate">
            Agentic Bank Copilot
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {mode === 'full' && (
            <button
              type="button"
              onClick={exportTranscript}
              title="Export transcript"
              className="p-1.5 rounded-md hover:bg-white/15 transition-colors cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
            </button>
          )}
          {mode === 'docked' && onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              title="Collapse Copilot"
              className="p-1.5 rounded-md hover:bg-white/15 transition-colors cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
          )}
          {mode === 'docked' && onToggleExpand && (
            <button
              type="button"
              onClick={onToggleExpand}
              title="Open full Copilot workspace"
              className="p-1.5 rounded-md hover:bg-white/15 transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-[#F8FAFD]">
        {mode === 'full' && (
          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 pb-2 border-b border-slate-200">
            <span className="font-medium text-[#102F50]">Unified Multi-Agent Orchestrator</span>
            <span aria-hidden="true">·</span>
            <span>Role: {user.role}</span>
            <span aria-hidden="true">·</span>
            <span>Citation-grounded against synthetic datasets &amp; policy docs</span>
          </div>
        )}

        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div key={msg.id} className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
              {isUser ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-200 mt-0.5"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#1769AA] to-[#3998E8] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}

              <div className={`min-w-0 max-w-[85%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1.5`}>
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-[#E9F2FD] text-[#102F50] border border-[#CFE2F9]'
                      : 'bg-white text-[#182536] border border-slate-200/90 shadow-[0_1px_2px_rgba(16,47,80,0.04)]'
                  }`}
                >
                  {msg.content}

                  {msg.structuredBars && msg.structuredBars.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100">
                      <div className="h-24 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={msg.structuredBars} margin={{ top: 4, right: 2, left: 2, bottom: 0 }}>
                            <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                            <Tooltip
                              contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0' }}
                              formatter={(val) => [`${val}% ROE`, 'Profitability']}
                            />
                            <Bar dataKey="value" fill="#1D63D0" radius={[3, 3, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}
                </div>

                {!isUser && (msg.citations?.length || msg.agentsInvolved?.length) && (
                  <div className="flex flex-col gap-1 px-0.5">
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="flex items-start gap-1.5 text-[10.5px] text-emerald-700">
                        <CheckCircle2 className="w-3 h-3 mt-0.5 shrink-0" />
                        <span>
                          Source: {msg.citations.join(' · ')}
                          {msg.executionId ? ` · ${msg.executionId}` : ''}
                        </span>
                      </div>
                    )}
                    {msg.agentsInvolved && mode === 'full' && (
                      <div className="text-[10.5px] text-slate-500">
                        Agents: {msg.agentsInvolved.join(' → ')}
                      </div>
                    )}
                    {msg.verifierScore && (
                      <div className={`text-[10.5px] font-medium ${msg.verifierPassed ? 'text-emerald-700' : 'text-rose-700'}`}>
                        9-Check Verifier: {msg.verifierPassed ? 'Passed' : 'Needs Review'} ({msg.verifierScore})
                        {typeof msg.evidenceCount === 'number' ? ` · ${msg.evidenceCount} evidence items` : ''}
                        {msg.degraded ? ' · degraded fallback' : ''}
                      </div>
                    )}
                    {msg.requiresApproval && (
                      <div className="flex items-center gap-1 text-[10.5px] text-amber-700">
                        <ShieldAlert className="w-3 h-3 shrink-0" />
                        <span>Human maker-checker approval required for action execution</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 pt-0.5">
                      {onNavigate && (
                        <button
                          type="button"
                          onClick={() => onNavigate('traces')}
                          className="text-[10.5px] font-medium px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[#102F50] transition-colors cursor-pointer"
                        >
                          Show trace
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={exportTranscript}
                        className="text-[10.5px] font-medium px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[#102F50] transition-colors cursor-pointer"
                      >
                        Export Report
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {sending && (
          <div className="flex items-center gap-2 text-xs text-[#1769AA] px-2 py-1">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Orchestrating domain agents &amp; validating sources...</span>
          </div>
        )}

        {error && (
          <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Composer */}
      <div className="p-3 border-t border-slate-200 bg-white shrink-0 space-y-2">
        <div className="flex items-center justify-between gap-2 text-[10.5px]">
          <span className="font-medium text-slate-500">Workflow Plan:</span>
          <select
            value={workflowTemplate}
            onChange={(e) => setWorkflowTemplate(e.target.value)}
            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-[#102F50] focus:outline-none"
          >
            {WORKFLOW_OPTIONS.map((w) => (
              <option key={w.id} value={w.id}>{w.label}</option>
            ))}
          </select>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative flex items-center"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about your bank..."
            className="w-full pr-10 pl-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3998E8]/35 focus:border-[#1769AA]"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send prompt"
            className="absolute right-1.5 w-7 h-7 rounded-lg bg-[#1769AA] hover:bg-[#102F50] text-white flex items-center justify-center disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {(mode === 'full' ? QUICK_PROMPTS : QUICK_PROMPTS.slice(0, 3)).map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={sending}
              onClick={() => handleSend(prompt)}
              className="text-[10.5px] font-medium px-2 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-[#E9F2FD] hover:border-[#BFD8F6] text-slate-600 hover:text-[#102F50] transition-colors whitespace-nowrap cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
