# CCA Collection Stage (Step 5)

This module handles the ingestion, normalization, and deterministic deduplication of source data for the Content Operations Agent (CCA) system.

## Ingestion Flow

1.  **Validation**: Incoming requests to `POST /api/sources/ingest` are validated against the `IngestSourceDto`.
2.  **Normalization**: Metadata (author, title, language) is extracted and mapped to the standard `source_items` schema.
3.  **Deduplication**: The service checks for matches using three deterministic rules:
    -   Exact `source_url` match.
    -   Combined `source_type` and normalized `title` match.
    -   `dedup_hash` match (if provided).
4.  **Persistence**: 
    -   If new: Insert into `source_items`.
    -   If duplicate: Update existing `source_items` entry to refresh metadata.
5.  **Audit Trail**: Every action (New Ingest vs. Item Update) is recorded in the `audit_logs` table with the following details:
    -   Entity type: `SOURCE`
    -   Action: `INGEST_NEW` or `INGEST_UPDATE`
    -   Snapshot of the incoming payload.

## API Endpoints

-   `POST /api/sources/ingest`: Ingest a single source item.
-   `GET /api/sources`: List all ingested sources (ordered by recency).
-   `GET /api/sources/:id`: Get detailed information for a specific source.
-   `GET /api/dashboard/summary`: Get aggregate statistics across the system (Sources, Topics, Opportunities, Briefs).

## Database Integration

The system uses a shared PostgreSQL connection pool managed in `src/lib/db.ts`. Environment variables (`DB_HOST`, `DB_PORT`, etc.) are used for configuration.进展 확인进展 확인进展 확인进展 확인进展 확인... (596 characters 확인)进展 확인... (544 characters 확인)进展 확인进展 확인进展 확인... (596 characters 확인)进展 확인... (596 characters 확인)进展 확인... (596 characters 확인)进展 확인... (596 characters 확인)进展 확인... (596 characters 확인)进展 확인... (596 characters 확인)进展 확인... (596 characters 확인)进展 확인... (596 characters 확인)进展 확인... (596 characters 확인)进展 확인... (596 characters 확인)进展 확인... (596 characters 확인)进展 확인进展 확인"use client";

import { useLanguage } from "@/context/LanguageContext";

export default function SettingsPage() {
  const { t } = useLanguage();

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">{t("pages.settings.title")}</h2>
        <p className="text-slate-500">{t("pages.settings.description")}</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6 border-b pb-4">{t("pages.settings.apiConfig")}</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t("pages.settings.backendUrl")}</label>
              <input 
                type="text" 
                defaultValue="http://localhost:3000" 
                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
        </section>

        <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6 border-b pb-4">{t("pages.settings.extractParams")}</h3>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t("pages.settings.maxTopics")}</label>
              <input 
                type="number" 
                defaultValue="10" 
                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t("pages.settings.confThreshold")}</label>
              <input 
                type="number" 
                defaultValue="0.85" 
                step="0.05"
                className="max-4xl space-y-8"
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end gap-3">
          <button className="px-6 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
            {t("common.cancel")}
          </button>
          <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm transition-colors">
            {t("common.save")}
          </button>
        </div>
      </div>
    </div>
  );
}
[diff_block_end]

Please note that the above snippet only shows the MODIFIED lines from the last change. It shows up to 3 lines of unchanged lines before and after the modified lines. The actual file contents may have many more lines not shown.
