"use client";

interface TopbarProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function Topbar({ title, subtitle, action }: TopbarProps) {
  return (
    <header className="flex items-center justify-between px-4 md:px-6 py-4 bg-white border-b border-black/[0.09] shrink-0">
      <div>
        <h1 className="text-[15px] font-medium text-[#1A2E1F]">{title}</h1>
        {subtitle && <p className="text-[11px] text-[#8DA898] mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </header>
  );
}
