"use client";

import { MOCK_DATA } from "@/mocks/data";
import { Target } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function OpportunitiesPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">{t("pages.opportunities.title")}</h2>
        <p className="text-slate-500">{t("pages.opportunities.description")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {MOCK_DATA.opportunities.map((opp) => (
          <div key={opp.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-start justify-between mb-4">
              <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                <Target className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-indigo-600">{t("pages.opportunities.probability")} {(opp.probability * 100).toFixed(0)}%</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">{opp.title}</h3>
            <p className="text-sm text-slate-500 mb-6">{t("pages.topics.tableSource")}: {opp.topicId}</p>
            <div className="flex gap-3">
              <button className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
                {t("pages.opportunities.createBrief")}
              </button>
              <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50">
                {t("pages.opportunities.dismiss")}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
