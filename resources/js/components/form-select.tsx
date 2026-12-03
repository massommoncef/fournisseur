import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { Option } from '@/types/suppliers';

type Props = {
    id?: string;
    name?: string;
    options: Option[];
    defaultValue?: string;
    value?: string;
    placeholder?: string;
    className?: string;
    onValueChange?: (value: string) => void;
};

export function FormSelect({
    id,
    options,
    placeholder,
    className = 'w-full',
    ...props
}: Props) {
    return (
        <Select {...props}>
            <SelectTrigger id={id} className={className}>
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
