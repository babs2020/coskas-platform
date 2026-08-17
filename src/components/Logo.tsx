import Image from "next/image";

export default function Logo({
  size = 40,
  showWordmark = true,
  textColor = "var(--coskas-green-900)",
}: {
  size?: number;
  showWordmark?: boolean;
  textColor?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <Image
        src="/logo-coskas.png"
        alt="Logo COSKAS — Comité d'Organisation au Service de Khalifa Ababacar Sy"
        width={size}
        height={size}
        priority
        className="rounded-full shrink-0"
      />
      {showWordmark && (
        <span className="font-bold text-lg tracking-wide" style={{ color: textColor }}>
          COSKAS
        </span>
      )}
    </div>
  );
}
