import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const SETTING_FIELDS = [
  { group: "General", fields: [
    { key: "site_name", label: "Site Name" },
    { key: "site_tagline", label: "Tagline" },
  ]},
  { group: "Contact", fields: [
    { key: "phone", label: "Phone" },
    { key: "whatsapp", label: "WhatsApp" },
    { key: "email", label: "Email" },
    { key: "address", label: "Address", multiline: true },
  ]},
  { group: "Social Media", fields: [
    { key: "facebook", label: "Facebook URL" },
    { key: "instagram", label: "Instagram URL" },
    { key: "twitter", label: "Twitter/X URL" },
    { key: "youtube", label: "YouTube URL" },
  ]},
  { group: "SEO", fields: [
    { key: "meta_title", label: "Meta Title" },
    { key: "meta_description", label: "Meta Description", multiline: true },
    { key: "google_analytics_id", label: "Google Analytics ID" },
  ]},
];

export default function AdminSettings() {
  const { data: settings, isLoading } = trpc.settings.list.useQuery();
  const utils = trpc.useUtils();
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (settings) {
      const map: Record<string, string> = {};
      settings.forEach((s) => { map[s.key] = s.value ?? ""; });
      setValues(map);
    }
  }, [settings]);

  const bulkUpdateMutation = trpc.settings.bulkUpdate.useMutation({
    onSuccess: () => { toast.success("Settings saved!"); utils.settings.list.invalidate(); },
    onError: () => toast.error("Failed to save settings"),
  });

  const handleSave = () => {
    const updates = Object.entries(values).map(([key, value]) => ({ key, value }));
    bulkUpdateMutation.mutate(updates);
  };

  if (isLoading) return <div className="text-muted-foreground text-sm">Loading settings...</div>;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Site Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage global website configuration</p>
      </div>

      <div className="space-y-6">
        {SETTING_FIELDS.map(({ group, fields }) => (
          <div key={group} className="bg-card border border-border rounded-2xl p-6 space-y-5">
            <h3 className="font-semibold text-foreground">{group}</h3>
            <div className="grid sm:grid-cols-2 gap-5">
              {fields.map(({ key, label, multiline }) => (
                <div key={key} className={`space-y-1.5 ${multiline ? "sm:col-span-2" : ""}`}>
                  <Label>{label}</Label>
                  {multiline ? (
                    <Textarea
                      rows={2}
                      value={values[key] ?? ""}
                      onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
                    />
                  ) : (
                    <Input
                      value={values[key] ?? ""}
                      onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Button onClick={handleSave} disabled={bulkUpdateMutation.isPending}>
        {bulkUpdateMutation.isPending ? "Saving..." : "Save All Settings"}
      </Button>
    </div>
  );
}
