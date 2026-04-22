"use client";

import { useState } from "react";
import { MOCK_DATA } from "@/mocks/data";
import { useLanguage } from "@/context/LanguageContext";

function DraftRow({ draft, t }: { draft: any; t: any }) {
  const [status, setStatus] = useState(draft.status);
  const isSent = status === 'reviewing';

  return (
    <tr className="hover:bg-slate-50 transition-colors">
      <td className="px-6 py-4 text-sm font-medium text-slate-900">{draft.title}</td>
      <td className="px-6 py-4 text-sm text-slate-500">{draft.channel}</td>
      <td className="px-6 py-4">
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
          isSent ? "bg-indigo-100 text-indigo-700" : "bg-amber-100 text-amber-700"
        }`}>
          {t(`status.${status}`)}
        </span>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden w-24">
            <div 
              className="h-full bg-indigo-500" 
              style={{ width: `${draft.confidence * 100}%` }}
            ></div>
          </div>
          <span className="text-xs font-medium text-slate-500">{(draft.confidence * 100).toFixed(0)}%</span>
        </div>
      </td>
      <td className="px-6 py-4 text-right">
        <button 
          onClick={() => setStatus('reviewing')}
          disabled={isSent}
          className={`text-sm font-medium transition-all ${
            isSent ? "text-slate-300 cursor-not-allowed" : "text-indigo-600 hover:text-indigo-900"
          }`}
        >
          {isSent ? "Sent" : t("pages.drafts.sendReview")}
        </button>
      </td>
    </tr>
  );
}

export default function DraftsPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">{t("pages.drafts.title")}</h2>
        <p className="text-slate-500">{t("pages.drafts.description")}</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.drafts.tableTitle")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.drafts.tableChannel")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.drafts.tableStatus")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.drafts.tableConfidence")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">{t("pages.drafts.sendReview")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {MOCK_DATA.drafts.map((draft) => (
              <DraftRow key={draft.id} draft={draft} t={t} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
