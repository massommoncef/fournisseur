import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    children: React.ReactNode;
    delay?: number;
    className?: string;
};

export function useInView<T extends Element>() {
    const ref = useRef<T>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const element = ref.current;

        if (!element) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.12 },
        );

        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    return { ref, visible };
}

export function Reveal({ children, delay = 0, className }: Props) {
    const { ref, visible } = useInView<HTMLDivElement>();

    return (
        <div
            ref={ref}
            data-visible={visible}
            className={cn('reveal', className)}
            style={{ transitionDelay: `${delay}ms` }}
        >
            {children}
        </div>
    );
}
