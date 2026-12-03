import type { ComponentProps, ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { Option } from '@/types/suppliers';

const controlClass =
    'w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm dark:bg-input/30';

export function Field({
    id,
    label,
    error,
    hint,
    required,
    className,
    children,
}: {
    id: string;
    label: string;
    error?: string;
    hint?: ReactNode;
    required?: boolean;
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={cn('grid content-start gap-2', className)}>
            <Label htmlFor={id}>
                {label}
                {required && ' *'}
            </Label>
            {children}
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            <InputError message={error} />
        </div>
    );
}

/**
 * Liste déroulante native : soumise telle quelle par le formulaire, avec un choix vide possible.
 */
export function NativeSelect({
    options,
    placeholder,
    className,
    ...props
}: ComponentProps<'select'> & { options: Option[]; placeholder?: string }) {
    return (
        <select className={cn(controlClass, 'h-9', className)} {...props}>
            {placeholder !== undefined && (
                <option value="">{placeholder}</option>
            )}
            {options.map((option) => (
                <option key={option.value} value={option.value}>
                    {option.label}
                </option>
            ))}
        </select>
    );
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
    return (
        <textarea
            className={cn(controlClass, 'min-h-24 py-2', className)}
            {...props}
        />
    );
}

/**
 * Cases à cocher envoyées sous la forme name[] (par exemple lots[]).
 * `visible` masque des cases sans les retirer du formulaire : une case cochée puis filtrée reste envoyée.
 */
export function CheckboxGroup({
    name,
    options,
    defaultValues = [],
    describe,
    visible,
    legend,
}: {
    name: string;
    options: Option[];
    defaultValues?: string[];
    describe?: (option: Option) => ReactNode;
    visible?: (option: Option) => boolean;
    legend: string;
}) {
    if (options.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                Aucun lot actif. Ajoutez-en depuis l'écran « Lots ».
            </p>
        );
    }

    return (
        <div
            role="group"
            aria-label={legend}
            className="grid gap-2 sm:grid-cols-2"
        >
            {options.map((option) => {
                const id = `${name}-${option.value}`;

                return (
                    <label
                        key={option.value}
                        htmlFor={id}
                        hidden={visible ? !visible(option) : undefined}
                        className="flex cursor-pointer items-start gap-2.5 rounded-md border px-3 py-2.5 text-sm transition-colors has-[:checked]:border-strong has-[:checked]:bg-brand-soft"
                    >
                        <input
                            id={id}
                            type="checkbox"
                            name={`${name}[]`}
                            value={option.value}
                            defaultChecked={defaultValues.includes(
                                option.value,
                            )}
                            className="mt-0.5 size-4 shrink-0 accent-(--strong)"
                        />
                        <span className="grid gap-0.5">
                            <span className="font-medium">{option.label}</span>
                            {describe?.(option)}
                        </span>
                    </label>
                );
            })}
        </div>
    );
}
