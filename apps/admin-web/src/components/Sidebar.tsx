"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Database, 
  Lightbulb, 
  Target, 
  FileText, 
  PenTool, 
  ClipboardCheck, 
  Terminal, 
  History, 
  Settings 
} from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";

export default function Sidebar() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const navItems = [
    { name: t("nav.dashboard"), href: "/", icon: LayoutDashboard },
    { name: t("nav.sources"), href: "/sources", icon: Database },
    { name: t("nav.topics"), href: "/topics", icon: Lightbulb },
    { name: t("nav.opportunities"), href: "/opportunities", icon: Target },
    { name: t("nav.briefs"), href: "/briefs", icon: FileText },
    { name: t("nav.drafts"), href: "/drafts", icon: PenTool },
    { name: t("nav.review"), href: "/review", icon: ClipboardCheck },
    { name: t("nav.promptRules"), href: "/prompt-rules", icon: Terminal },
    { name: t("nav.auditLogs"), href: "/audit-logs", icon: History },
    { name: t("nav.settings"), href: "/settings", icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen fixed left-0 top-0 border-r border-slate-800">
      <div className="p-6">
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <span className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-sm">C</span>
          CCA Admin
        </h1>
      </div>
      <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                isActive 
                  ? "bg-indigo-600 text-white" 
                  : "hover:bg-slate-800 hover:text-slate-100"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-sm font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-800 text-xs text-slate-500">
        v0.4.0-skeleton
      </div>
    </aside>
  );
}
