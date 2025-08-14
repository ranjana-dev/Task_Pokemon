"use client";
export default function Pagination({
  page, totalPages, onPage,
}: { page: number; totalPages: number; onPage: (p:number)=>void }) {
  return (
    <div className="flex items-center justify-center gap-2">
      <button
        onClick={() => onPage(Math.max(1, page-1))}
        disabled={page<=1}
        className="rounded border px-3 py-1 text-sm disabled:opacity-50"
      >Prev</button>
      <span className="text-sm">Page {page} / {totalPages || 1}</span>
      <button
        onClick={() => onPage(Math.min(totalPages, page+1))}
        disabled={page>=totalPages}
        className="rounded border px-3 py-1 text-sm disabled:opacity-50"
      >Next</button>
    </div>
  );
}
