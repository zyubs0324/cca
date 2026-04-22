"use client";

import { MOCK_DATA } from "@/mocks/data";
import { useLanguage } from "@/context/LanguageContext";

export default function TopicsPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">{t("pages.topics.title")}</h2>
        <p className="text-slate-500">{t("pages.topics.description")}</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.topics.tableName")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.topics.tableSource")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.topics.tableSentiment")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">{t("pages.topics.createOpp")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {MOCK_DATA.topics.map((topic) => (
              <tr key={topic.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-slate-900">{topic.name}</td>
                <td className="px-6 py-4 text-sm text-slate-500">{topic.sourceId}</td>
                <td className="px-6 py-4">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                    {topic.sentiment}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-sm text-indigo-600 hover:text-indigo-900 font-medium">{t("pages.topics.createOpp")}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
