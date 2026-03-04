import Link from "next/link";

export default function HomePage(): React.ReactElement {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950">
      <h1 className="text-4xl font-bold text-white">LeadKit</h1>
      <p className="mt-4 text-lg text-slate-400">
        Lead scoring for indie developers.
      </p>
      <div className="mt-8 flex gap-4">
        <Link
          href="/login"
          className="rounded-md bg-indigo-500 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-600"
        >
          Login
        </Link>
        <Link
          href="/signup"
          className="rounded-md border border-slate-700 px-6 py-2 text-sm font-medium text-slate-300 hover:border-slate-500"
        >
          Sign Up
        </Link>
      </div>
    </main>
  );
}
