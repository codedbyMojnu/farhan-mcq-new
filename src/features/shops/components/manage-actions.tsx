"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export type EditField = {
  key: string;
  label: string;
  value: string;
  placeholder?: string;
  type?: "text" | "number";
};

export function ManageActions({
  onSave,
  onDelete,
  onChanged,
  fields,
  title,
}: {
  onSave: (values: Record<string, string>) => Promise<unknown>;
  onDelete: () => Promise<unknown>;
  onChanged?: () => void;
  fields: EditField[];
  title: string;
}) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.key, f.value])),
  );
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await onSave(values);
      toast.success("আপডেট হয়েছে");
      setOpen(false);
      onChanged?.();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm(`"{title}" মুছে ফেলতে চান?`) ) return;
    setBusy(true);
    try {
      await onDelete();
      toast.success("মুছে ফেলা হয়েছে");
      onChanged?.();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="flex gap-1">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setValues(Object.fromEntries(fields.map((f) => [f.key, f.value])));
            setOpen(true);
          }}
          title="সম্পাদনা"
        >
          <Pencil className="size-4" />
        </Button>
        <Button size="sm" variant="ghost" onClick={() => void remove()} disabled={busy} title="মুছুন">
          <Trash2 className="size-4 text-destructive" />
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{title} সম্পাদনা</DialogTitle></DialogHeader>
          <div className="space-y-3">
            {fields.map((f) => (
              <div key={f.key} className="space-y-1">
                <label className="text-xs text-muted-foreground">{f.label}</label>
                <Input
                  type={f.type ?? "text"}
                  aria-label={f.label}
                  placeholder={f.placeholder}
                  value={values[f.key] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                />
              </div>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>বাতিল</Button>
              <Button onClick={() => void save()} disabled={busy}>{busy ? "…" : "সংরক্ষণ"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
