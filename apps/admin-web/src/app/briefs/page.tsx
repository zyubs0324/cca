"use client";

import { MOCK_DATA } from "@/mocks/data";
import { useLanguage } from "@/context/LanguageContext";

export default function BriefsPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">{t("pages.briefs.title")}</h2>
        <p className="text-slate-500">{t("pages.briefs.description")}</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.briefs.tableTitle")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.briefs.tableAudience")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.briefs.tableAngle")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.briefs.tableStatus")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">{t("pages.briefs.generateDraft")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {MOCK_DATA.briefs.map((brief) => (
              <tr key={brief.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-slate-900">{brief.title}</td>
                <td className="px-6 py-4 text-sm text-slate-500">{brief.audience}</td>
                <td className="px-6 py-4 text-sm text-slate-500">{brief.angle}</td>
                <td className="px-6 py-4">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    {t(`status.${brief.status}`)}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-sm text-indigo-600 hover:text-indigo-900 font-medium">{t("pages.briefs.generateDraft")}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
