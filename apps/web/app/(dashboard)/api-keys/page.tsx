"use client";

import { useState } from "react";
import { mockApiKeys, type ApiKey } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import * as Dialog from "@radix-ui/react-dialog";
import { Copy, Key, Plus, Trash2, X, AlertTriangle, Check } from "lucide-react";

export default function ApiKeysPage(): React.ReactElement {
  const [keys, setKeys] = useState<ApiKey[]>(mockApiKeys);
  const [createOpen, setCreateOpen] = useState(false);
  const [revokeId, setRevokeId] = useState<string | null>(null);
  const [newKeyName, setNewKeyName] = useState("");
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleCreate(): void {
    if (!newKeyName.trim()) return;
    const key = `lk_live_${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`;
    const newApiKey: ApiKey = {
      id: `k${Date.now()}`,
      name: newKeyName,
      prefix: `lk_live_${key.slice(8, 12)}`,
      created: new Date().toISOString().split("T")[0],
      lastUsed: "Never",
    };
    setKeys((prev) => [...prev, newApiKey]);
    setGeneratedKey(key);
    setNewKeyName("");
  }

  function handleRevoke(id: string): void {
    setKeys((prev) => prev.filter((k) => k.id !== id));
    setRevokeId(null);
  }

  function handleCopy(): void {
    if (generatedKey) {
      navigator.clipboard.writeText(generatedKey).catch(() => {
        // Clipboard may not be available
      });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleCloseCreate(): void {
    setCreateOpen(false);
    setGeneratedKey(null);
    setNewKeyName("");
    setCopied(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">API Keys</h1>
          <p className="text-sm text-slate-400">Manage your API access tokens</p>
        </div>
        <Dialog.Root open={createOpen} onOpenChange={setCreateOpen}>
          <Dialog.Trigger asChild>
            <Button size="sm">
              <Plus className="mr-1 h-4 w-4" />
              Create New Key
            </Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
            <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-slate-800 bg-slate-900 p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <Dialog.Title className="text-lg font-semibold text-white">
                  {generatedKey ? "API Key Created" : "Create New API Key"}
                </Dialog.Title>
                <Dialog.Close asChild>
                  <button
                    onClick={handleCloseCreate}
                    className="rounded p-1 text-slate-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </Dialog.Close>
              </div>

              {!generatedKey ? (
                <div className="mt-4 space-y-4">
                  <div>
                    <label className="text-sm text-slate-400">Key Name</label>
                    <Input
                      className="mt-1"
                      placeholder="e.g. Production"
                      value={newKeyName}
                      onChange={(e) => setNewKeyName(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleCreate} className="w-full">
                    Generate Key
                  </Button>
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  <div className="flex items-center gap-2 rounded-md border border-amber-500/20 bg-amber-500/10 p-3">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                    <p className="text-xs text-amber-400">
                      Copy now — this key will never be shown again.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 overflow-x-auto rounded bg-slate-800 px-3 py-2 text-xs text-slate-300">
                      {generatedKey}
                    </code>
                    <button
                      onClick={handleCopy}
                      className="rounded p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <Button onClick={handleCloseCreate} variant="secondary" className="w-full">
                    Done
                  </Button>
                </div>
              )}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>

      {/* Keys table */}
      <div className="rounded-lg border border-slate-800 bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Key</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium">Last Used</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {keys.map((key) => (
                <tr key={key.id} className="border-b border-slate-800/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Key className="h-4 w-4 text-slate-500" />
                      <span className="text-white">{key.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <code className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
                      {key.prefix}...
                    </code>
                  </td>
                  <td className="px-4 py-3 text-slate-400">{key.created}</td>
                  <td className="px-4 py-3 text-slate-400">{key.lastUsed}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setRevokeId(key.id)}
                      className="rounded p-1 text-slate-500 hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {keys.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No API keys. Create one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Revoke confirmation dialog */}
      <Dialog.Root open={revokeId !== null} onOpenChange={() => setRevokeId(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg border border-slate-800 bg-slate-900 p-6 shadow-xl">
            <Dialog.Title className="text-lg font-semibold text-white">
              Revoke API Key
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-slate-400">
              Are you sure? Any applications using this key will immediately lose access.
            </Dialog.Description>
            <div className="mt-4 flex gap-3 justify-end">
              <Button variant="secondary" size="sm" onClick={() => setRevokeId(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => revokeId && handleRevoke(revokeId)}
              >
                Revoke
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
