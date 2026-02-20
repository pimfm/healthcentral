"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveDataPoint } from "./actions";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface DataEntryDialogProps {
  slug: string;
  name: string;
  unit: string | null;
  date: string;
  open: boolean;
  onClose: () => void;
}

export function DataEntryDialog({ slug, name, unit, date, open, onClose }: DataEntryDialogProps) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const formData = new FormData();
    formData.set("slug", slug);
    formData.set("value", value);
    formData.set("date", date);

    await saveDataPoint(formData);
    setSaving(false);
    setValue("");
    onClose();
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log {name}</DialogTitle>
          <DialogDescription>
            Enter a value for {date}{unit ? ` (${unit})` : ""}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="number"
            step="any"
            placeholder={`Enter value${unit ? ` in ${unit}` : ""}`}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!value || saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
