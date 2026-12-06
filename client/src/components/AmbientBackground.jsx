const STARS = [
  { top: '8%', left: '12%', size: 2, delay: '0s' },
  { top: '14%', left: '78%', size: 2.5, delay: '1.2s' },
  { top: '22%', left: '34%', size: 1.5, delay: '0.6s' },
  { top: '28%', left: '88%', size: 2, delay: '2.1s' },
  { top: '38%', left: '8%', size: 2, delay: '1.7s' },
  { top: '46%', left: '62%', size: 1.5, delay: '0.9s' },
  { top: '58%', left: '19%', size: 2.5, delay: '2.6s' },
  { top: '64%', left: '83%', size: 2, delay: '0.3s' },
  { top: '76%', left: '42%', size: 1.5, delay: '1.9s' },
  { top: '82%', left: '91%', size: 2, delay: '2.9s' },
  { top: '88%', left: '15%', size: 2, delay: '1.1s' },
  { top: '19%', left: '53%', size: 2, delay: '3.2s' },
];

export default function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10" aria-hidden="true">
      {/* Deep base gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#16122e_0%,_#090914_65%,_#05050b_100%)]" />

      {/* Aurora blobs */}
      <div className="animate-aurora-1 absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full bg-rose-500/18 blur-[120px]" />
      <div className="animate-aurora-2 absolute top-1/4 -right-28 h-[500px] w-[500px] rounded-full bg-violet-600/20 blur-[130px]" />
      <div className="animate-aurora-1 absolute -bottom-36 left-1/3 h-[420px] w-[420px] rounded-full bg-amber-400/10 blur-[120px]" />

      {/* Subtle grid shimmer */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Twinkling starfield */}
      {STARS.map((star, idx) => (
        <span
          key={idx}
          className="animate-twinkle absolute rounded-full bg-white"
          style={{
            top: star.top,
            left: star.left,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: star.delay,
          }}
        />
      ))}
    </div>
  );
}
