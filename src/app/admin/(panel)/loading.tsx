// Shown instantly when moving between admin pages, while the page's data loads.
export default function Loading() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading">
      <div className="h-3 w-24 rounded bg-[#dde5ec]" />
      <div className="mt-3 h-9 w-72 max-w-full rounded-lg bg-[#e3e9ef]" />
      <div className="mt-3 h-4 w-96 max-w-full rounded bg-[#e9eef3]" />
      <div className="mt-8 grid grid-cols-2 gap-4 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-28 rounded-2xl bg-white ring-1 ring-[#e3e9ef]" />)}</div>
      <div className="mt-4 h-80 rounded-2xl bg-white ring-1 ring-[#e3e9ef]" />
    </div>
  );
}
