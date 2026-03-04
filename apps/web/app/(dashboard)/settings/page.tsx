"use client";

import { useState } from "react";
import * as Switch from "@radix-ui/react-switch";
import * as Slider from "@radix-ui/react-slider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle } from "lucide-react";

type DigestFrequency = "daily" | "weekly" | "off";

export default function SettingsPage(): React.ReactElement {
  const [webhookUrl, setWebhookUrl] = useState("https://hooks.slack.com/services/T00/B00/xxxx");
  const [toastVisible, setToastVisible] = useState(false);
  const [threshold, setThreshold] = useState([75]);
  const [digest, setDigest] = useState<DigestFrequency>("daily");

  function handleTestWebhook(): void {
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3000);
  }

  const digestOptions: { value: DigestFrequency; label: string }[] = [
    { value: "daily", label: "Daily" },
    { value: "weekly", label: "Weekly" },
    { value: "off", label: "Off" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-slate-400">Manage integrations and alert preferences</p>
      </div>

      {/* Toast */}
      {toastVisible && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400 shadow-lg">
          <CheckCircle className="h-4 w-4" />
          Webhook test successful!
        </div>
      )}

      {/* Slack Integration */}
      <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
        <h2 className="text-sm font-medium text-white">Slack Integration</h2>
        <p className="mt-1 text-xs text-slate-400">
          Receive alerts directly in your Slack channel
        </p>
        <div className="mt-4 flex gap-3">
          <Input
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://hooks.slack.com/services/..."
            className="flex-1"
          />
          <Button onClick={handleTestWebhook} variant="secondary" size="sm">
            Test Webhook
          </Button>
        </div>
      </div>

      {/* Alert Thresholds */}
      <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
        <h2 className="text-sm font-medium text-white">Alert Thresholds</h2>
        <p className="mt-1 text-xs text-slate-400">
          Get notified when a lead score crosses this threshold
        </p>
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-300">Score threshold</span>
            <span className="rounded bg-indigo-500/10 px-2 py-0.5 text-sm font-medium text-indigo-400">
              {threshold[0]}
            </span>
          </div>
          <Slider.Root
            className="relative flex h-5 w-full touch-none select-none items-center"
            value={threshold}
            onValueChange={setThreshold}
            min={50}
            max={90}
            step={1}
          >
            <Slider.Track className="relative h-1.5 w-full grow rounded-full bg-slate-800">
              <Slider.Range className="absolute h-full rounded-full bg-indigo-500" />
            </Slider.Track>
            <Slider.Thumb className="block h-4 w-4 rounded-full bg-white shadow focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </Slider.Root>
          <div className="flex justify-between text-xs text-slate-500">
            <span>50</span>
            <span>90</span>
          </div>
        </div>
      </div>

      {/* Email Digest */}
      <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
        <h2 className="text-sm font-medium text-white">Email Digest</h2>
        <p className="mt-1 text-xs text-slate-400">
          Choose how often you receive email summaries
        </p>
        <div className="mt-4 flex gap-2">
          {digestOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setDigest(option.value)}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                digest === option.value
                  ? "bg-indigo-500 text-white"
                  : "bg-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
