export type User = {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
    role_label: string | null;
    can: {
        manageSuppliers: boolean;
        changeSupplierStatus: boolean;
        deleteSuppliers: boolean;
        viewDashboard: boolean;
        viewActivity: boolean;
        manageUsers: boolean;
        recordPreselection: boolean;
        manageLots: boolean;
    };
};
