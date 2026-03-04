import { Button } from "@/components/ui/button";
import { CreditCard, Check } from "lucide-react";

const features = [
  "1,000 leads/mo",
  "Full enrichment",
  "Slack & email alerts",
  "API access",
];

export default function BillingPage(): React.ReactElement {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Billing</h1>
        <p className="text-sm text-slate-400">Manage your subscription</p>
      </div>

      <div className="max-w-md rounded-lg border border-slate-800 bg-slate-900 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/10">
            <CreditCard className="h-5 w-5 text-indigo-500" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Indie Plan</h2>
            <p className="text-sm text-slate-400">$9/mo</p>
          </div>
        </div>

        <ul className="mt-4 space-y-2">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-2 text-sm text-slate-300">
              <Check className="h-4 w-4 text-indigo-500" />
              {feature}
            </li>
          ))}
        </ul>

        <div className="mt-6">
          <Button className="w-full">Upgrade to Pro — $29/mo</Button>
        </div>
      </div>
    </div>
  );
}
