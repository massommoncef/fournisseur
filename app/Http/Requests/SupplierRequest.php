<?php

namespace App\Http\Requests;

use App\Enums\BusinessType;
use App\Models\Supplier;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SupplierRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Gate::allows('manage-suppliers');
    }

    /**
     * « Grue  Fictive EURL » et « Grue Fictive EURL » doivent être reconnus comme le même nom.
     */
    protected function prepareForValidation(): void
    {
        foreach (['name', 'code', 'country'] as $field) {
            if (is_string($this->input($field))) {
                $this->merge([$field => Str::squish($this->input($field))]);
            }
        }

        // Pays laissé vide : entreprise algérienne.
        if (blank($this->input('country'))) {
            $this->merge(['country' => Supplier::HOME_COUNTRY]);
        }

        // Montants saisis avec des espaces ou une virgule : « 1 500 000,00 ».
        foreach (['share_capital', 'average_revenue'] as $field) {
            if (is_string($this->input($field))) {
                $this->merge([$field => str_replace([' ', "\u{00A0}", "\u{202F}", ','], ['', '', '', '.'], $this->input($field))]);
            }
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $supplier = $this->route('supplier');
        $supplierId = $supplier instanceof Supplier ? $supplier->id : null;

        return [
            // La collation MariaDB (utf8mb4_unicode_ci) ignore les majuscules et les accents.
            'name' => ['required', 'string', 'max:255', Rule::unique('suppliers')->ignore($supplierId)],
            'legal_form' => ['nullable', 'string', 'max:50'],
            'trade_register' => ['nullable', 'string', 'max:50', Rule::unique('suppliers')->ignore($supplierId)],
            'tax_id' => ['nullable', 'string', 'max:50', Rule::unique('suppliers')->ignore($supplierId)],
            'statistical_id' => ['nullable', 'string', 'max:50'],
            'tax_article' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'wilaya' => ['nullable', 'string', 'max:80'],
            'country' => ['required', 'string', 'max:80'],
            'phone' => ['nullable', 'string', 'max:30'],
            'fax' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'activity' => ['nullable', 'string', 'max:255'],
            // Laissé vide, le numéro est attribué automatiquement (F-00001...).
            'code' => ['nullable', 'string', 'max:30', 'regex:/^[\pL\pN\-\/\.]+$/u', Rule::unique('suppliers')->ignore($supplierId)],
            'founded_at' => ['nullable', 'date', 'before_or_equal:today'],
            'contact_name' => ['nullable', 'string', 'max:150'],
            'contact_title' => ['nullable', 'string', 'max:100'],
            'share_capital' => ['nullable', 'numeric', 'min:0', 'max:99999999999999'],
            'average_revenue' => ['nullable', 'numeric', 'min:0', 'max:9999999999999999'],
            'business_type' => ['nullable', Rule::enum(BusinessType::class)],
            'qualification_class' => ['nullable', 'integer', 'between:1,9'],
            'staff_count' => ['nullable', 'integer', 'min:0', 'max:65000'],
            'equipment_count' => ['nullable', 'integer', 'min:0', 'max:65000'],
            'contact_phone' => ['nullable', 'string', 'max:30'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'observation' => ['nullable', 'string', 'max:2000'],
            'lots' => ['nullable', 'array', 'max:50'],
            'lots.*' => ['integer', 'distinct', Rule::exists('lots', 'id')],
        ];
    }

    /**
     * Champs de la fiche, sans les lots qui sont synchronisés à part.
     *
     * @return array<string, mixed>
     */
    public function supplierAttributes(): array
    {
        return Arr::except($this->validated(), ['lots']);
    }

    /**
     * @return list<int>
     */
    public function lotIds(): array
    {
        return array_values(array_map('intval', $this->validated('lots') ?? []));
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.unique' => 'Un fournisseur porte déjà cette raison sociale. Vérifiez la liste avant d\'en créer un nouveau.',
            'trade_register.unique' => 'Un fournisseur possède déjà ce registre de commerce.',
            'tax_id.unique' => 'Un fournisseur possède déjà ce NIF.',
            'code.unique' => 'Ce numéro fournisseur est déjà attribué.',
            'code.regex' => 'Le numéro fournisseur ne peut contenir que des lettres, des chiffres et les signes - / .',
            'founded_at.before_or_equal' => 'La date de création ne peut pas être dans le futur.',
            'qualification_class.between' => 'La classe de qualification va de 1 à 9.',
        ];
    }
}
