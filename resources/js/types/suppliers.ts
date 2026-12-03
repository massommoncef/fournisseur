export type Option = {
    value: string;
    label: string;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

export type SupplierStatus = "pending" | "active" | "suspended" | "archived";

export type DocumentValidity = "valid" | "expiring" | "expired" | "permanent";

export type PreselectionStatus = "none" | "valid" | "expired";

export type SupplierFormData = {
    id?: number;
    code?: string | null;
    name?: string;
    founded_at?: string | null;
    contact_name?: string | null;
    contact_phone?: string | null;
    contact_email?: string | null;
    observation?: string | null;
    lots?: number[];
    legal_form?: string | null;
    trade_register?: string | null;
    tax_id?: string | null;
    statistical_id?: string | null;
    tax_article?: string | null;
    address?: string | null;
    wilaya?: string | null;
    country?: string | null;
    phone?: string | null;
    fax?: string | null;
    email?: string | null;
    activity?: string | null;
    contact_title?: string | null;
    share_capital?: string | number | null;
    average_revenue?: string | number | null;
    business_type?: string | null;
    qualification_class?: number | null;
    staff_count?: number | null;
    equipment_count?: number | null;
};

export type PrequalificationGrid = {
    grid: "prestations" | "fourniture";
    label: string;
    criteria: {
        label: string;
        points: number | null;
        max: number;
        detail: string;
    }[];
    computed: number;
    computed_max: number;
};

export type SupplierRow = {
    id: number;
    code: string | null;
    name: string;
    domains: string[];
    lots: string[];
    tax_id: string | null;
    wilaya: string | null;
    activity: string | null;
    status: SupplierStatus;
    status_label: string;
    amount: number;
    attention_documents: number;
};

export type SupplierDetail = Omit<SupplierFormData, "lots"> & {
    id: number;
    name: string;
    domains: string[];
    years_of_existence: number | null;
    meets_existence_requirement: boolean;
    preselection_status: PreselectionStatus;
    preselected_at: string | null;
    preselection_expires_at: string | null;
    preselection_reference: string | null;
    preselection_score: number | null;
    business_type_label: string | null;
    is_national: boolean;
    lots: { id: number; name: string }[];
    status: SupplierStatus;
    status_label: string;
    status_reason: string | null;
    creator: string | null;
    created_at: string;
    deletable: boolean;
};

export type SupplierDocumentRow = {
    id: number;
    type: string;
    original_name: string;
    issued_at: string | null;
    expires_at: string | null;
    validity: DocumentValidity;
    replaced: boolean;
    uploader: string | null;
};

export type ProcurementRow = {
    id: number;
    type_label: string;
    reference: string;
    title: string;
    amount: number | null;
    currency: string;
    awarded_at: string | null;
    due_at: string | null;
    completed_at: string | null;
    quality_rating: number | null;
    completion_note: string | null;
    timeliness: Timeliness;
    delay_days: number;
    state: string;
    state_label: string;
    type: string;
    has_document: boolean;
    document_name: string | null;
    supplier?: { id: number; name: string } | null;
};

/** Synthèse des engagements d'un fournisseur (bons de commande, consultations, marchés). */
export type EngagementSummary = {
    by_type: { value: string; label: string; count: number; amount: number }[];
    count: number;
    amount: number;
    on_time: number;
    measured: number;
    average_quality: number | null;
    rated: number;
    last_awarded_at: string | null;
};

export type Timeliness = "on_time" | "late" | "overdue" | "running" | "unknown";

export type LotRow = {
    id: number;
    number: number | null;
    part: string | null;
    part_label: string | null;
    name: string;
    description: string | null;
    requires_equipment_list: boolean;
    is_active: boolean;
    suppliers_count: number;
    active_suppliers_count: number;
};
