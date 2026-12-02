"use client";

import { useEffect, useState } from "react";
import { Check, Save } from "lucide-react";
import QuoteCanvas from "@/components/quote/QuoteCanvas";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FONT_PRESETS, PALETTE_PRESETS } from "@/lib/quote-presets";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function BrandKitPage() {
  const [saving, setSaving] = useState(false);
  const [kit, setKit] = useState({
    handle: "Quote-Me",
    defaultFont: "sans",
    defaultPalette: "brand",
    showWatermark: true,
  });

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/user/profile");
      if (!res.ok) return;
      const profile = await res.json();
      if (profile?.brandKit) {
        setKit((prev) => ({ ...prev, ...profile.brandKit }));
      } else if (profile?.username) {
        setKit((prev) => ({ ...prev, handle: `@${profile.username}` }));
      }
    };
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brandKit: kit }),
      });
      if (!res.ok) throw new Error("Failed to save Brand Kit");
      toast.success("Brand Kit saved — new quotes will use these defaults");
    } catch (error) {
      toast.error(error.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <form onSubmit={handleSave} className="flex flex-col gap-6">
        <div>
          <h2 className="text-2xl font-semibold">Brand kit</h2>
          <p className="text-sm text-muted-foreground">
            Configure your default watermark handle, font pairing, and color
            palette. Every new quote in the studio starts with your Brand Kit.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Brand identity</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="handle">Default watermark / handle</Label>
                <Button
                  type="button"
                  size="xs"
                  variant={kit.showWatermark ? "default" : "outline"}
                  onClick={() =>
                    setKit({ ...kit, showWatermark: !kit.showWatermark })
                  }
                >
                  {kit.showWatermark ? "Show watermark" : "Hide watermark"}
                </Button>
              </div>
              <Input
                id="handle"
                value={kit.handle}
                onChange={(e) => setKit({ ...kit, handle: e.target.value })}
                placeholder="@yourbrand"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label>Default typography</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                {Object.values(FONT_PRESETS).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setKit({ ...kit, defaultFont: f.key })}
                    className={cn(
                      "cursor-pointer rounded-lg border p-3 text-left transition hover:border-primary",
                      kit.defaultFont === f.key
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    )}
                  >
                    <p
                      style={{ fontFamily: f.fontFamily }}
                      className="font-semibold"
                    >
                      {f.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {f.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Default color palette</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                {Object.values(PALETTE_PRESETS).map((p) => {
                  const active = kit.defaultPalette === p.key;
                  return (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => setKit({ ...kit, defaultPalette: p.key })}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-left transition hover:border-primary",
                        active ? "border-primary bg-primary/5" : "border-border"
                      )}
                    >
                      <span className="flex -space-x-1">
                        <span
                          style={{ backgroundColor: p.accent }}
                          className="size-5 rounded-full ring-1 ring-black/10"
                        />
                        <span
                          style={{ backgroundColor: p.secondary }}
                          className="size-5 rounded-full ring-1 ring-black/10"
                        />
                        <span
                          style={{ backgroundColor: p.highlight }}
                          className="size-5 rounded-full ring-1 ring-black/10"
                        />
                      </span>
                      <span className="text-sm font-medium">{p.label}</span>
                      {active ? (
                        <Check className="ml-auto size-4 text-primary" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <div>
          <Button type="submit" disabled={saving}>
            <Save className="size-4" />
            {saving ? "Saving…" : "Save brand kit"}
          </Button>
        </div>
      </form>

      <div className="xl:sticky xl:top-20 xl:self-start">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Brand kit preview</CardTitle>
          </CardHeader>
          <CardContent>
            <QuoteCanvas
              prompt="Consistency turns good writing into a recognizable brand."
              author={kit.handle || "Creator"}
              tag="brand"
              layoutKey="editorial"
              styleConfig={{
                fontFamily: kit.defaultFont,
                palette: kit.defaultPalette,
                watermarkText: kit.handle,
                showWatermark: kit.showWatermark,
              }}
              className="mx-auto"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
