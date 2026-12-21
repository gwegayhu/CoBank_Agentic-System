import { useState } from 'react';
import { BookOpen, Search, Plus, FileText, Lock, Loader2, X, CheckCircle2 } from 'lucide-react';
import type { KnowledgeDocument, PlatformSnapshot } from '../../types/banking';
import { apiFetch } from '../../lib/api';
import { DynamicIfrrPanel } from '../DynamicIfrrPanel';

interface Props {
  snapshot: PlatformSnapshot;
  onDocumentsChange: (docs: KnowledgeDocument[]) => void;
  onAuditRefresh: () => void;
}

export function KnowledgeView({ snapshot, onDocumentsChange, onAuditRefresh }: Props) {
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [ragResult, setRagResult] = useState<{
    answer: string;
    citations: { id: string; title: string; version: string; category: string; accessLevel: string }[];
  } | null>(null);
  const [searchDoc, setSearchDoc] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<KnowledgeDocument['category']>('SOP');
  const [department, setDepartment] = useState('Operations');
  const [accessLevel, setAccessLevel] = useState<KnowledgeDocument['accessLevel']>('Internal');
  const [content, setContent] = useState('');
  const [uploading, setUploading] = useState(false);

  const visibleDocs = snapshot.documents.filter((d) =>
    !searchDoc.trim() ||
    `${d.title} ${d.category} ${d.department}`.toLowerCase().includes(searchDoc.toLowerCase())
  );

  async function askRag(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || asking) return;
    setAsking(true);
    try {
      const res = await apiFetch<{
        answer: string;
        citations: { id: string; title: string; version: string; category: string; accessLevel: string }[];
      }>('/api/knowledge/ask', {
        method: 'POST',
        body: JSON.stringify({ question }),
      });
      setRagResult(res);
      onAuditRefresh();
    } finally {
      setAsking(false);
    }
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || content.trim().length < 20) return;
    setUploading(true);
    try {
      const res = await apiFetch<{ documents: KnowledgeDocument[] }>('/api/knowledge/documents', {
        method: 'POST',
        body: JSON.stringify({ title, category, department, accessLevel, content }),
      });
      onDocumentsChange(res.documents);
      onAuditRefresh();
      setShowUpload(false);
      setTitle('');
      setContent('');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#102F50] tracking-tight">Knowledge Intelligence (Enterprise RAG)</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Permission-enforced institutional repository with hybrid semantic retrieval and inline citations
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowUpload(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1769AA] hover:bg-[#102F50] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Ingest Document
        </button>
      </div>

      <DynamicIfrrPanel domain="knowledge" onProposalCreated={() => onAuditRefresh()} />

      {/* RAG Search & Synthesis Workbench */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#102F50]">
          <BookOpen className="w-4 h-4 text-[#1769AA]" />
          Ask the Institutional Policy &amp; SOP Assistant
        </div>
        <form onSubmit={askRag} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., What is the maximum DTI ratio and collateral coverage in Credit Policy v4.2?"
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:bg-white focus:outline-none focus:border-[#1769AA]"
          />
          <button
            type="submit"
            disabled={asking || !question.trim()}
            className="px-5 py-2.5 rounded-xl bg-[#102F50] hover:bg-[#1769AA] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            {asking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            Query Knowledge Base
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {[
            'What are the NBE FX open position limits?',
            'When does a loan become Stage 3 NPL?',
            'Who must approve reconciliation breaks over $5,000?',
          ].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setQuestion(q)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#E9F2FD] text-slate-600 cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {ragResult && (
          <div className="p-4 rounded-xl bg-[#F4F7FB] border border-slate-200 space-y-2.5">
            <div className="text-xs text-[#182536] leading-relaxed whitespace-pre-wrap">{ragResult.answer}</div>
            {ragResult.citations.length > 0 && (
              <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-3 text-[11px] text-[#16845B]">
                {ragResult.citations.map((c) => (
                  <span key={c.id} className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {c.title} ({c.version})
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Document Repository */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#102F50]">Authorized Documents ({visibleDocs.length})</h2>
          <input
            type="text"
            value={searchDoc}
            onChange={(e) => setSearchDoc(e.target.value)}
            placeholder="Filter documents..."
            className="text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-slate-50 focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleDocs.map((doc) => (
            <div key={doc.id} className="p-4 rounded-xl border border-slate-200 bg-[#FCFDFE] space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <FileText className="w-4 h-4 text-[#1769AA] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-[#102F50]">{doc.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {doc.category} · {doc.department} · {doc.version} · {doc.chunkCount} chunks
                    </div>
                  </div>
                </div>
                <span className={`text-[10.5px] font-semibold flex items-center gap-1 shrink-0 ${
                  doc.accessLevel === 'Confidential' ? 'text-[#C83D4B]' : 'text-slate-500'
                }`}>
                  {doc.accessLevel === 'Confidential' && <Lock className="w-3 h-3" />}
                  {doc.accessLevel}
                </span>
              </div>
              <p className="text-[11.5px] text-slate-600 line-clamp-3 leading-relaxed">{doc.content}</p>
              <div className="text-[10.5px] text-slate-400">
                Updated {doc.updatedAt} · {doc.freshness} · {doc.author}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showUpload && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleUpload} className="bg-white rounded-2xl w-full max-w-lg p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="text-sm font-bold text-[#102F50]">Ingest Institutional Document into RAG Index</h3>
              <button type="button" onClick={() => setShowUpload(false)} className="p-1 hover:bg-slate-100 rounded cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Document Title" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs" />
            <div className="grid grid-cols-3 gap-2">
              <select value={category} onChange={(e) => setCategory(e.target.value as KnowledgeDocument['category'])} className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs">
                <option value="SOP">SOP</option>
                <option value="Credit Policy">Credit Policy</option>
                <option value="NBE Directive">NBE Directive</option>
                <option value="Risk Framework">Risk Framework</option>
                <option value="Compliance">Compliance</option>
                <option value="Operations">Operations</option>
              </select>
              <input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Department" className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs" />
              <select value={accessLevel} onChange={(e) => setAccessLevel(e.target.value as KnowledgeDocument['accessLevel'])} className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs">
                <option value="Public">Public</option>
                <option value="Internal">Internal</option>
                <option value="Confidential">Confidential</option>
              </select>
            </div>
            <textarea required rows={5} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Paste policy text, directive summary, or SOP instructions..." className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowUpload(false)} className="px-3 py-2 text-xs text-slate-600 cursor-pointer">Cancel</button>
              <button type="submit" disabled={uploading} className="px-4 py-2 rounded-lg bg-[#1769AA] text-white text-xs font-semibold cursor-pointer">
                {uploading ? 'Indexing...' : 'Chunk & Index'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
