"use client";

import { MOCK_DATA } from "@/mocks/data";
import { useLanguage } from "@/context/LanguageContext";

export default function PromptRulesPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{t("pages.promptRules.title")}</h2>
          <p className="text-slate-500">{t("pages.promptRules.description")}</p>
        </div>
        <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
          {t("pages.promptRules.newPrompt")}
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.promptRules.tableName")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.promptRules.tableVersion")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">{t("common.edit")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {MOCK_DATA.promptRules.map((rule) => (
              <tr key={rule.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-slate-900">{rule.name}</td>
                <td className="px-6 py-4 text-sm text-slate-500">
                  <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-600 font-mono text-xs">v{rule.version}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-sm text-indigo-600 hover:text-indigo-900 font-medium">{t("common.edit")}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
