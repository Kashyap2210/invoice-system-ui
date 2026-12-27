import type { ReactNode } from "react";
import { EmptyState, ErrorState, Spinner } from "./States";

export interface DataTableProps {
  headers: string[];
  children: ReactNode;
  loading?: boolean;
  error?: string | null;
  emptyMessage?: string;
  isEmpty?: boolean;
}

export function DataTable({
  headers,
  children,
  loading = false,
  error = null,
  emptyMessage = "No records found.",
  isEmpty = false,
}: DataTableProps) {
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} />;
  if (isEmpty) return <EmptyState>{emptyMessage}</EmptyState>;

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-4 py-3">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  );
}
