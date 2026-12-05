import { Badge } from "@/components/ui/badge";

/** Shown only to admins: public users never receive inactive categories, sub-categories or sets. */
export function HiddenBadge({ isActive }: { isActive?: boolean }) {
  if (isActive !== false) return null;
  return (
    <Badge variant="outline" className="border-amber-400/60 text-amber-300">
      লুকানো
    </Badge>
  );
}
