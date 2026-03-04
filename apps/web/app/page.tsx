import Link from "next/link";
import { Target, ArrowRight, Code, Check } from "lucide-react";

const stats = [
  "2,400+ indie makers",
  "avg 34% more trials converted",
  "$9/mo flat",
];

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "",
    description: "Get started",
    features: ["100 leads/mo", "Basic scoring", "Email alerts"],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Indie",
    price: "$9",
    period: "/mo",
    description: "For growing products",
    features: ["1,000 leads/mo", "Full enrichment", "Slack + email alerts", "API access"],
    cta: "Start Free",
    highlighted: true,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/mo",
    description: "For teams",
    features: ["Unlimited leads", "Team seats", "Priority support", "Custom webhooks"],
    cta: "Go Pro",
    highlighted: false,
  },
];

const testimonials = [
  {
    initials: "JK",
    name: "Jake Kim",
    role: "Founder, ShipFast",
    quote: "Switched from HubSpot and saved $890/mo. LeadKit gives me exactly what I need — which free trials are worth my time.",
  },
  {
    initials: "SM",
    name: "Sara Martinez",
    role: "Indie maker",
    quote: "I went from guessing which leads to follow up with to knowing in real-time. Conversion rate up 41%.",
  },
  {
    initials: "RL",
    name: "Ryan Liu",
    role: "CTO, Stackly",
    quote: "The Slack alerts alone are worth it. My team knows instantly when a trial user shows buying signals.",
  },
];

const GAUGE_RADIUS = 70;
const GAUGE_CIRCUMFERENCE = 2 * Math.PI * GAUGE_RADIUS;
const GAUGE_SCORE = 87;
const GAUGE_DASHARRAY = `${(GAUGE_SCORE / 100) * GAUGE_CIRCUMFERENCE} ${GAUGE_CIRCUMFERENCE}`;

export default function HomePage(): React.ReactElement {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Sticky header */}
      <header className="sticky top-0 z-50 border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Target className="h-6 w-6 text-indigo-500" />
            <span className="text-lg font-bold">LeadKit</span>
          </div>
          <nav className="hidden items-center gap-6 text-sm text-slate-400 md:flex">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#pricing" className="hover:text-white">Pricing</a>
            <a href="#docs" className="hover:text-white">Docs</a>
          </nav>
          <Link
            href="/signup"
            className="rounded-md bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600"
          >
            Start Free
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-24 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Know which free trials
          <br />
          <span className="text-indigo-500">are worth chasing</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
          LeadKit scores every lead in real-time. HubSpot charges $800+/mo.
          LeadKit is $9/mo.
        </p>

        {/* Animated score gauge */}
        <div className="mx-auto mt-12 flex justify-center">
          <svg width="180" height="180" viewBox="0 0 180 180" className="drop-shadow-lg">
            <circle
              cx="90"
              cy="90"
              r={GAUGE_RADIUS}
              fill="none"
              className="stroke-slate-800"
              strokeWidth="14"
            />
            <circle
              cx="90"
              cy="90"
              r={GAUGE_RADIUS}
              fill="none"
              stroke="#6366f1"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={GAUGE_DASHARRAY}
              transform="rotate(-90 90 90)"
              className="animate-gauge"
            />
            <text
              x="90"
              y="90"
              textAnchor="middle"
              dominantBaseline="central"
              fill="white"
              fontSize="36"
              fontWeight="bold"
            >
              {GAUGE_SCORE}
            </text>
          </svg>
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-md bg-indigo-500 px-6 py-3 text-sm font-medium text-white hover:bg-indigo-600"
          >
            Start Free — no CC
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#docs"
            className="inline-flex items-center gap-2 rounded-md border border-slate-700 px-6 py-3 text-sm font-medium text-slate-300 hover:border-slate-500 hover:text-white"
          >
            View Docs
          </a>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-slate-800 bg-slate-900/50">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-center gap-8 px-4 py-8 text-center sm:flex-row sm:gap-16">
          {stats.map((stat) => (
            <p key={stat} className="text-sm font-medium text-slate-300">
              {stat}
            </p>
          ))}
        </div>
      </section>

      {/* Code snippet */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold">Two lines of code</h2>
          <p className="mt-3 text-slate-400">
            Drop in our snippet and start scoring leads instantly
          </p>
        </div>
        <div className="mx-auto mt-10 max-w-2xl overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-2">
            <Code className="h-4 w-4 text-slate-500" />
            <span className="text-xs text-slate-500">JavaScript</span>
          </div>
          <pre className="overflow-x-auto p-5 text-sm leading-relaxed">
            <code>
              <span className="text-indigo-400">lk</span>
              <span className="text-slate-300">.</span>
              <span className="text-emerald-400">identify</span>
              <span className="text-slate-300">{"({ "}</span>
              <span className="text-orange-300">userId</span>
              <span className="text-slate-300">{": "}</span>
              <span className="text-emerald-300">{`'u_123'`}</span>
              <span className="text-slate-300">{", "}</span>
              <span className="text-orange-300">plan</span>
              <span className="text-slate-300">{": "}</span>
              <span className="text-emerald-300">{`'free'`}</span>
              <span className="text-slate-300">{", "}</span>
              <span className="text-orange-300">company</span>
              <span className="text-slate-300">{": "}</span>
              <span className="text-emerald-300">{`'Acme'`}</span>
              <span className="text-slate-300">{" })"}</span>
              {"\n"}
              <span className="text-indigo-400">lk</span>
              <span className="text-slate-300">.</span>
              <span className="text-emerald-400">track</span>
              <span className="text-slate-300">{"("}</span>
              <span className="text-emerald-300">{`'upgrade_click'`}</span>
              <span className="text-slate-300">{", { "}</span>
              <span className="text-orange-300">value</span>
              <span className="text-slate-300">{": "}</span>
              <span className="text-purple-400">29</span>
              <span className="text-slate-300">{" })"}</span>
            </code>
          </pre>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold">Simple pricing</h2>
          <p className="mt-3 text-slate-400">No surprises. Cancel anytime.</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-lg border p-6 ${
                plan.highlighted
                  ? "border-indigo-500 bg-indigo-500/5 ring-1 ring-indigo-500/20"
                  : "border-slate-800 bg-slate-900"
              }`}
            >
              {plan.highlighted && (
                <span className="mb-4 inline-block rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-400">
                  Most Popular
                </span>
              )}
              <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
              <p className="mt-1 text-sm text-slate-400">{plan.description}</p>
              <div className="mt-4">
                <span className="text-4xl font-bold text-white">{plan.price}</span>
                {plan.period && (
                  <span className="text-slate-400">{plan.period}</span>
                )}
              </div>
              <ul className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2 text-sm text-slate-300"
                  >
                    <Check className="h-4 w-4 text-indigo-500" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className={`mt-6 block rounded-md py-2.5 text-center text-sm font-medium ${
                  plan.highlighted
                    ? "bg-indigo-500 text-white hover:bg-indigo-600"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Social proof */}
      <section className="border-t border-slate-800 bg-slate-900/30 px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold">
            Loved by indie makers
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="rounded-lg border border-slate-800 bg-slate-900 p-6"
              >
                <p className="text-sm leading-relaxed text-slate-300">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/10 text-sm font-bold text-indigo-400">
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-gradient-to-r from-indigo-500/10 via-indigo-500/5 to-slate-950 px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold">
            Start capturing smarter leads today
          </h2>
          <p className="mt-4 text-slate-400">
            Free plan included. No credit card required.
          </p>
          <Link
            href="/signup"
            className="mt-8 inline-flex items-center gap-2 rounded-md bg-indigo-500 px-8 py-3 text-sm font-medium text-white hover:bg-indigo-600"
          >
            Start Free
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 px-4 py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-indigo-500" />
            <span className="font-bold">LeadKit</span>
          </div>
          <nav className="flex gap-6 text-sm text-slate-500">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#pricing" className="hover:text-white">Pricing</a>
            <a href="#docs" className="hover:text-white">Docs</a>
            <Link href="/login" className="hover:text-white">Login</Link>
          </nav>
          <p className="text-sm text-slate-600">
            &copy; 2024 LeadKit. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
