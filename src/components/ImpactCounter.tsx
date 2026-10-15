import { useEffect, useState, useRef } from 'react';

interface ImpactCounterProps {
  end: number;
  duration?: number;
  label: string;
  suffix?: string;
}

export default function ImpactCounter({ end, duration = 2000, label, suffix = '' }: ImpactCounterProps) {
  const [count, setCount] = useState(typeof window === 'undefined' ? end : 0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const counterRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);

            let startTime: number;

            const animate = (currentTime: number) => {
              if (!startTime) startTime = currentTime;
              const progress = Math.min((currentTime - startTime) / duration, 1);

              setCount(Math.floor(progress * end));

              if (progress < 1) {
                animationFrameRef.current = requestAnimationFrame(animate);
              }
            };

            animationFrameRef.current = requestAnimationFrame(animate);
          }
        });
      },
      { threshold: 0.3 }
    );

    if (counterRef.current) {
      observer.observe(counterRef.current);
    }

    return () => {
      if (animationFrameRef.current !== undefined) cancelAnimationFrame(animationFrameRef.current);
      if (counterRef.current) {
        observer.unobserve(counterRef.current);
      }
    };
  }, [end, duration, hasAnimated]);

  return (
    <div ref={counterRef} className="text-center">
      <div className="text-4xl md:text-5xl font-bold text-[#A855F7] mb-2">
        {count}{suffix}
      </div>
      <div className="text-sm md:text-base text-white font-medium">{label}</div>
    </div>
  );
}
