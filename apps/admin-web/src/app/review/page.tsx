"use client";

import { MOCK_DATA } from "@/mocks/data";
import { 
  CheckCircle, 
  XCircle, 
  Edit3, 
  AlertTriangle, 
  ExternalLink,
  Info,
  ClipboardCheck,
  ChevronDown,
  AlertCircle
} from "lucide-react";
import { useState, useMemo } from "react";
import { useLanguage } from "@/context/LanguageContext";

export default function ReviewQueuePage() {
  const [selectedItem, setSelectedItem] = useState(MOCK_DATA.reviewQueue[0]);
  const [sortBy, setSortBy] = useState<'latest' | 'confidence' | 'risk'>('latest');
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  
  const [checklist, setChecklist] = useState({
    fact_check: false,
    source_check: false,
    risk_check: false,
    structure_check: false,
    expression_check: false
  });
  
  const [rejectionReason, setRejectionReason] = useState("");
  const [feedback, setFeedback] = useState("");
  const [editContent, setEditContent] = useState("");

  const { t } = useLanguage();

  // Sorting Logic
  const sortedQueue = useMemo(() => {
    return [...MOCK_DATA.reviewQueue].sort((a, b) => {
      if (sortBy === 'confidence') return a.confidence - b.confidence;
      if (sortBy === 'risk') {
          const riskA = a.riskNotes.length;
          const riskB = b.riskNotes.length;
          return riskB - riskA;
      }
      return 0; // default latest
    });
  }, [sortBy]);

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return "text-emerald-600 bg-emerald-50 border-emerald-100";
    if (score >= 0.6) return "text-amber-600 bg-amber-50 border-amber-100";
    return "text-red-600 bg-red-50 border-red-100";
  };

  const isChecklistComplete = Object.values(checklist).every(v => v);

  return (
    <div className="flex h-[calc(100vh-120px)] gap-6 relative">
      {/* Sidebar List */}
      <div className="w-1/3 flex flex-col gap-4 overflow-y-auto pr-2">
        <div className="mb-2 flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{t("pages.review.title")}</h2>
            <p className="text-sm text-slate-500">{t("pages.review.description", { count: sortedQueue.length })}</p>
          </div>
          
          <div className="relative">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="appearance-none bg-slate-50 border border-slate-200 text-slate-600 text-xs py-2 px-3 pr-8 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
            >
              <option value="latest">{t("pages.review.sorting.latest")}</option>
              <option value="confidence">{t("pages.review.sorting.confidence")}</option>
              <option value="risk">{t("pages.review.sorting.risk")}</option>
            </select>
            <ChevronDown className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
          </div>
        </div>
        
        {sortedQueue.map((item) => (
          <button 
            key={item.id}
            onClick={() => {
                setSelectedItem(item);
                setEditContent("");
            }}
            className={`text-left p-4 rounded-xl border transition-all ${
              selectedItem.id === item.id 
                ? "bg-white border-indigo-600 shadow-md ring-1 ring-indigo-600" 
                : "bg-white border-slate-200 hover:border-slate-300 shadow-sm"
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                {item.channel}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getConfidenceColor(item.confidence)}`}>
                {(item.confidence * 100).toFixed(0)}%
              </span>
            </div>
            <h3 className="font-bold text-slate-900 line-clamp-2 text-sm mb-2">{item.title}</h3>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <AlertTriangle className={`w-3 h-3 ${item.confidence < 0.7 ? "text-red-500" : "text-amber-500"}`} />
                {item.confidence < 0.7 ? "High Risk Detected" : t("pages.review.riskIdentified")}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Detail View */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        {selectedItem ? (
          <>
            <div className="p-6 border-b border-slate-100 flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-full uppercase">
                    {selectedItem.channel}
                  </span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getConfidenceColor(selectedItem.confidence)}`}>
                    AI Confidence Score: {(selectedItem.confidence * 100).toFixed(0)}%
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">{selectedItem.title}</h2>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setEditContent(selectedItem.title + "\n\n" + selectedItem.riskNotes); 
                    setShowEditModal(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  <Edit3 className="w-4 h-4" /> {t("common.edit")}
                </button>
                <button 
                  onClick={() => setShowRejectModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
                >
                  <XCircle className="w-4 h-4" /> {t("common.reject")}
                </button>
                <button 
                  onClick={() => setShowApproveModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm transition-colors"
                >
                  <CheckCircle className="w-4 h-4" /> {t("common.approve")}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* AI Insight Section */}
              <div className="grid grid-cols-2 gap-6">
                <div className={`p-4 rounded-xl border ${selectedItem.confidence < 0.7 ? "bg-red-50 border-red-100" : "bg-amber-50 border-amber-100"}`}>
                  <h4 className={`flex items-center gap-2 font-bold text-sm mb-3 ${selectedItem.confidence < 0.7 ? "text-red-800" : "text-amber-800"}`}>
                    <AlertTriangle className="w-4 h-4" /> {t("pages.review.riskNotes")}
                  </h4>
                  <p className={`text-sm leading-relaxed ${selectedItem.confidence < 0.7 ? "text-red-700" : "text-amber-700"}`}>
                    {selectedItem.riskNotes}
                  </p>
                </div>
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <h4 className="flex items-center gap-2 text-blue-800 font-bold text-sm mb-3">
                    <Info className="w-4 h-4" /> {t("pages.review.references")}
                  </h4>
                  <ul className="space-y-2">
                    {selectedItem.sourceReferences.map((ref, idx) => (
                      <li key={idx}>
                        <a 
                          href={ref.startsWith('http') ? ref : `https://${ref}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-sm text-blue-700 flex items-center gap-2 group cursor-pointer hover:underline"
                        >
                          <ExternalLink className="w-3 h-3 opacity-50 group-hover:opacity-100" /> {ref}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Content Canvas */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t("pages.review.contentBody")}</h4>
                <div className="p-8 bg-slate-50 border border-slate-100 rounded-2xl min-h-[400px]">
                  <p className="text-slate-700 leading-8 text-lg">
                    This is a mocked content body for the draft titled <span className="font-bold underline text-indigo-600">"{selectedItem.title}"</span>. 
                    In a real implementation, this area would contain the full rich-text output or structured content blocks generated by the AI based on the brief lineage.
                  </p>
                  <p className="text-slate-700 leading-8 text-lg mt-6">
                    {t("pages.review.lineage")}: <br/>
                    <code className="bg-white px-2 py-1 rounded text-sm text-indigo-500 font-mono">
                      Source (AI Trends) → Topic (Multi-Agent Systems) → Opportunity (Operational Efficiency) → Brief (Building Autonomous Stack)
                    </code>
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <ClipboardCheck className="w-16 h-16 mb-4 opacity-20" />
            <p>{t("pages.review.selectItem")}</p>
          </div>
        )}
      </div>

      {/* --- Modals --- */}
      {showApproveModal && (
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">{t("pages.review.checklist.title")}</h3>
              <p className="text-xs text-slate-500 mt-1">{t("pages.review.checklist.description")}</p>
            </div>
            <div className="p-6 space-y-4">
              {Object.keys(checklist).map((key) => (
                <label key={key} className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors">
                  <input 
                    type="checkbox" 
                    checked={checklist[key as keyof typeof checklist]}
                    onChange={(e) => setChecklist({...checklist, [key]: e.target.checked})}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm font-medium text-slate-700">{t(`pages.review.checklist.${key}` as any)}</span>
                </label>
              ))}
              <div className="mt-6 pt-6 border-t border-slate-100">
                <textarea 
                  placeholder="추가 피드백 (선택사항)"
                  className="w-full p-3 rounded-lg border border-slate-200 text-sm h-24 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
            </div>
            <div className="p-4 bg-slate-50 flex gap-3">
              <button onClick={() => setShowApproveModal(false)} className="flex-1 py-2 text-sm font-bold text-slate-600 hover:text-slate-800">{t("common.cancel")}</button>
              <button disabled={!isChecklistComplete} className={`flex-[2] py-2 rounded-lg text-sm font-bold shadow-sm transition-all ${isChecklistComplete ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-slate-200 text-slate-400 cursor-not-allowed"}`}>{t("common.approve")}</button>
            </div>
          </div>
        </div>
      )}

      {showRejectModal && (
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">{t("pages.review.rejectionReasons.title")}</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 gap-2">
                {['FACT_ERROR', 'LOW_QUALITY', 'POLICY_RISK', 'DUPLICATION'].map((code) => (
                  <button 
                    key={code}
                    onClick={() => setRejectionReason(code)}
                    className={`text-left p-3 rounded-lg border text-sm font-medium transition-all ${rejectionReason === code ? "bg-red-50 border-red-200 text-red-700" : "bg-white border-slate-100 text-slate-600 hover:border-slate-200"}`}
                  >
                    {t(`pages.review.rejectionReasons.${code}` as any)}
                  </button>
                ))}
              </div>
              <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="상세 반려 사유 (필수)" className="w-full p-3 rounded-lg border border-slate-200 text-sm h-32 outline-none focus:ring-2 focus:ring-red-500 transition-all"/>
            </div>
            <div className="p-4 bg-slate-50 flex gap-3">
              <button onClick={() => setShowRejectModal(false)} className="flex-1 py-2 text-sm font-bold text-slate-600 hover:text-slate-800">{t("common.cancel")}</button>
              <button disabled={!rejectionReason || !feedback} className={`flex-[2] py-2 rounded-lg text-sm font-bold shadow-sm transition-all ${rejectionReason && feedback ? "bg-red-600 text-white hover:bg-red-700" : "bg-slate-200 text-slate-400 cursor-not-allowed"}`}>{t("common.reject")}</button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-900">{t("common.edit")} & {t("common.approve")}</h3>
              <div className="flex items-center gap-2 px-3 py-1 bg-amber-100 border border-amber-200 rounded-full text-[10px] font-bold text-amber-700">
                <AlertCircle className="w-3 h-3" />
                -20% Confidence Penalty Applied on Edit
              </div>
            </div>
            <div className="flex-1 p-6 flex flex-col gap-4">
              <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} className="flex-1 w-full p-6 text-lg text-slate-700 leading-relaxed border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-serif" spellCheck={false}/>
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800 leading-relaxed font-medium">{t("pages.review.editWarning")}</p>
              </div>
            </div>
            <div className="p-4 bg-slate-50 flex justify-end gap-3 px-6">
              <button onClick={() => setShowEditModal(false)} className="px-6 py-2 text-sm font-bold text-slate-600 hover:text-slate-800">{t("common.cancel")}</button>
              <button className="px-8 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold shadow-md hover:bg-indigo-700 transition-all">{t("common.save")} & {t("common.approve")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
