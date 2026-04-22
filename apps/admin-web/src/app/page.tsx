"use client";

import { MOCK_DATA } from "@/mocks/data";
import { 
  ClipboardCheck, 
  Database, 
  Lightbulb, 
  PenTool,
  ArrowUpRight,
  Clock
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function DashboardPage() {
  const { t } = useLanguage();

  const stats = [
    { name: t("dashboard.totalSources"), value: MOCK_DATA.sources.length, icon: Database, color: "bg-blue-500" },
    { name: t("dashboard.activeTopics"), value: MOCK_DATA.topics.length, icon: Lightbulb, color: "bg-amber-500" },
    { name: t("dashboard.pendingDrafts"), value: MOCK_DATA.drafts.length, icon: PenTool, color: "bg-indigo-500" },
    { name: t("dashboard.reviewQueue"), value: MOCK_DATA.reviewQueue.length, icon: ClipboardCheck, color: "bg-emerald-500" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">{t("dashboard.title")}</h2>
        <p className="text-slate-500">{t("dashboard.description")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className={`${stat.color} p-3 rounded-lg text-white`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">{stat.name}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900">{t("dashboard.recentActivity")}</h3>
            <button className="text-indigo-600 text-sm font-medium hover:underline flex items-center gap-1">
              {t("dashboard.viewAuditLogs")} <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-4">
            {MOCK_DATA.auditLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="p-2 bg-slate-100 rounded-full text-slate-400">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">{log.action}</p>
                  <p className="text-xs text-slate-500">Initiated by {log.user}</p>
                </div>
                <div className="text-xs text-slate-400">{log.timestamp}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
            <ClipboardCheck className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="font-bold text-slate-900">{t("dashboard.queueHealth")}</h3>
          <p className="text-sm text-slate-500 max-w-xs mt-2">
            {t("dashboard.queueHealthyDesc", { count: MOCK_DATA.reviewQueue.length })}
          </p>
          <button className="mt-6 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
            {t("dashboard.processQueue")}
          </button>
        </div>
      </div>
    </div>
  );
}
