const PALETTE = [
  { bg: "var(--fd-brand-primary)" },
  { bg: "var(--fd-brand-teal)" },
  { bg: "var(--ds-orange-magic-600,#c45000)" },
  { bg: "var(--ds-blue-magic-600,#007f95)" },
  { bg: "var(--ds-purple-base-600,#554e7b)" },
  { bg: "var(--ds-red-magic-600,#d03275)" },
];

function colorFor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length].bg;
}

function initialsFor(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
}

export default function AvatarChip({ name, size = 28 }: { name: string; size?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-[var(--ds-border-radius-medium)] font-semibold text-white"
      style={{
        width: size,
        height: size,
        background: colorFor(name),
        fontSize: Math.max(10, Math.round(size * 0.38)),
      }}
    >
      {initialsFor(name)}
    </div>
  );
}
