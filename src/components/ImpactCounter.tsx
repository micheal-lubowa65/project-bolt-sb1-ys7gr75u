import { useEffect, useState, useRef } from 'react';

interface ImpactCounterProps {
  end: number;
  duration?: number;
  label: string;
  suffix?: string;
}

export default function ImpactCounter({ end, duration = 2000, label, suffix = '' }: ImpactCounterProps) {
  const [count, setCount] = useState(typeof window === 'undefined' ? end : 0);
  const counterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = counterRef.current;
    if (!element) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches || duration <= 0 || typeof IntersectionObserver === 'undefined') {
      setCount(end);
      return;
    }

    let started = false;
    let animationFrame: number | undefined;
    setCount(0);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !started) {
            started = true;
            observer.disconnect();

            let startTime: number | undefined;

            const animate = (currentTime: number) => {
              if (startTime === undefined) startTime = currentTime;
              const progress = Math.min((currentTime - startTime) / duration, 1);

              setCount(Math.floor(progress * end));

              if (progress < 1) {
                animationFrame = requestAnimationFrame(animate);
              }
            };

            animationFrame = requestAnimationFrame(animate);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(element);

    const handleReducedMotion = () => {
      if (reducedMotion.matches) {
        observer.disconnect();
        if (animationFrame !== undefined) cancelAnimationFrame(animationFrame);
        setCount(end);
      }
    };
    reducedMotion.addEventListener('change', handleReducedMotion);

    return () => {
      if (animationFrame !== undefined) cancelAnimationFrame(animationFrame);
      observer.disconnect();
      reducedMotion.removeEventListener('change', handleReducedMotion);
    };
  }, [end, duration]);

  return (
    <div ref={counterRef} className="text-center">
      <div className="text-4xl md:text-5xl font-bold text-[#A855F7] mb-2 tabular-nums">
        {count}{suffix}
      </div>
      <div className="text-sm md:text-base text-white font-medium">{label}</div>
    </div>
  );
}
