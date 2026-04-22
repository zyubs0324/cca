"use client";

import { Bell, User, Search, Globe } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function Header() {
  const { lang, setLang, t } = useLanguage();

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
      <div className="flex items-center gap-4 text-slate-500">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder={t('common.search')}
            className="pl-10 pr-4 py-1.5 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-indigo-500 w-64"
          />
        </div>
      </div>
      <div className="flex items-center gap-6">
        {/* Language Toggle */}
        <div className="flex bg-slate-100 rounded-lg p-1 border border-slate-200 shadow-inner">
          <button 
            onClick={() => setLang('ko')}
            className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
              lang === 'ko' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            KO
          </button>
          <button 
            onClick={() => setLang('en')}
            className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
              lang === 'en' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            EN
          </button>
        </div>

        <button className="text-slate-500 hover:text-slate-800 relative">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
          <div className="text-right">
            <p className="text-sm font-semibold text-slate-900">Admin User</p>
            <p className="text-xs text-slate-500">Operator</p>
          </div>
          <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-slate-400" />
          </div>
        </div>
      </div>
    </header>
  );
}
