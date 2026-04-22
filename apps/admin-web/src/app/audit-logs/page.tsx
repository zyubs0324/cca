"use client";

import { MOCK_DATA } from "@/mocks/data";
import { useLanguage } from "@/context/LanguageContext";

export default function AuditLogsPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">{t("pages.auditLogs.title")}</h2>
        <p className="text-slate-500">{t("pages.auditLogs.description")}</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.auditLogs.tableTime")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.auditLogs.tableAction")}</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("pages.auditLogs.tableUser")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {MOCK_DATA.auditLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 text-sm text-slate-500 font-mono">{log.timestamp}</td>
                <td className="px-6 py-4 text-sm font-medium text-slate-900">{log.action}</td>
                <td className="px-6 py-4 text-sm text-slate-500">{log.user}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
