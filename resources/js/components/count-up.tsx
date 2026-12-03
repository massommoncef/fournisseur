import { useEffect, useState } from 'react';
import { useInView } from '@/components/reveal';

type Props = {
    value: number;
    format?: (value: number) => string;
    duration?: number;
};

export function CountUp({
    value,
    format = (current) => Math.round(current).toString(),
    duration = 1100,
}: Props) {
    const { ref, visible } = useInView<HTMLSpanElement>();
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        if (!visible) {
            return;
        }

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setCurrent(value);

            return;
        }

        const start = performance.now();
        let frame = 0;

        const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            setCurrent(value * (1 - Math.pow(1 - progress, 3)));

            if (progress < 1) {
                frame = requestAnimationFrame(tick);
            }
        };

        frame = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(frame);
    }, [visible, value, duration]);

    return (
        <span ref={ref} className="tabular-nums">
            {format(current)}
        </span>
    );
}
