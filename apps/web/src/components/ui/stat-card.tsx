import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  accent?: "forest" | "moss" | "amber" | "rose";
  className?: string;
}

const accentMap = {
  forest: "text-[#1C3A2B]",
  moss:   "text-[#4A7C59]",
  amber:  "text-[#D4A843]",
  rose:   "text-[#C2697A]",
};

export function StatCard({ label, value, icon: Icon, accent = "forest", className }: StatCardProps) {
  return (
    <div className={cn("bg-white rounded-[12px] border border-black/[0.08] p-4", className)}>
      {Icon && <Icon className="w-4 h-4 text-[#8DA898] mb-2" />}
      <p className={cn("text-2xl font-semibold font-voice", accentMap[accent])}>{value}</p>
      <p className="text-[11px] text-[#8DA898] mt-0.5">{label}</p>
    </div>
  );
}
