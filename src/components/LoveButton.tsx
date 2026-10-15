import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Heart } from 'lucide-react';

interface Burst { id: number; x: number; y: number }

function HeartBurst({ burst, onComplete }: { burst: Burst; onComplete: (id: number) => void }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) return;
    const animations = Array.from(container.current.children).map((heart, index) => {
      const spread = Math.sin(index * 2.4) * (70 + (index % 5) * 24);
      const rise = 130 + (index % 7) * 24;
      const rotation = Math.sin(index * 1.7) * 50;
      return heart.animate([
        { transform: 'translate(-50%, -50%) scale(0.95)', opacity: 0, offset: 0 },
        { transform: `translate(calc(-50% + ${spread * 0.2}px), calc(-50% - 24px)) scale(1) rotate(${rotation * 0.2}deg)`, opacity: 1, offset: 0.16 },
        { transform: `translate(calc(-50% + ${spread}px), calc(-50% - ${rise}px)) scale(0.95) rotate(${rotation}deg)`, opacity: 0, offset: 1 },
      ], { duration: 1100 + (index % 5) * 100, delay: index * 25, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both' });
    });
    Promise.all(animations.map(animation => animation.finished)).then(() => onComplete(burst.id)).catch(() => {});
    return () => animations.forEach(animation => animation.cancel());
  }, [burst, onComplete]);

  return <div ref={container} className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
    {Array.from({ length: 18 }, (_, index) => <Heart key={index} fill="currentColor" strokeWidth={1.5}
      className="absolute" style={{ left: burst.x, top: burst.y, width: 14 + (index % 4) * 5, height: 14 + (index % 4) * 5,
        color: ['#A855F7', '#EC4899', '#F472B6', '#0047AB'][index % 4], opacity: 0 }} />)}
  </div>;
}

export default function LoveButton() {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [sent, setSent] = useState(false);
  const nextId = useRef(0);
  const completeBurst = useCallback((id: number) => setBursts(current => current.filter(burst => burst.id !== id)), []);

  return <>
    <button type="button" aria-label="Send love to Ms. Cissy Odu" title="Send some love"
      className="love-button absolute -bottom-2 -right-2 z-10 bg-gradient-to-br from-[#0047AB] to-[#A855F7] rounded-full p-3 shadow-lg text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A855F7]"
      onClick={event => {
        setSent(true);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const burst = { id: nextId.current++, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        setBursts(current => [...current.slice(-2), burst]);
      }}>
      <Heart className="w-6 h-6" fill={sent ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
    <span className="sr-only" role="status">{sent ? 'Love sent!' : ''}</span>
    {bursts.length > 0 && createPortal(bursts.map(burst => <HeartBurst key={burst.id} burst={burst} onComplete={completeBurst} />), document.body)}
  </>;
}
