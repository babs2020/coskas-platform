export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="30" fill="var(--coskas-green-800)" stroke="var(--coskas-gold-500)" strokeWidth="2" />
        <path
          d="M20 32a12 12 0 0 0 20.5 8.5A14 14 0 1 1 26 16a12 12 0 0 0-6 16Z"
          fill="var(--coskas-gold-400)"
        />
        <circle cx="44" cy="19" r="2.6" fill="var(--coskas-gold-400)" />
        <text x="32" y="47" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--coskas-gold-400)" fontFamily="Georgia, serif">
          P
        </text>
      </svg>
      <span className="font-bold text-lg tracking-wide" style={{ color: "var(--coskas-green-900)" }}>
        COSKAS
      </span>
    </div>
  );
}
