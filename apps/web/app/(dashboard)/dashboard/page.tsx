export default function DashboardPage(): React.ReactElement {
  return (
    <main className="min-h-screen bg-slate-950 p-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="mt-2 text-slate-400">
          Your lead scoring overview will appear here.
        </p>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Total Leads</p>
            <p className="mt-2 text-3xl font-bold text-white">0</p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Hot Leads</p>
            <p className="mt-2 text-3xl font-bold text-indigo-400">0</p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Conversion Rate</p>
            <p className="mt-2 text-3xl font-bold text-white">0%</p>
          </div>
        </div>
      </div>
    </main>
  );
}
