export interface User {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    phone_number?: string;
    date_of_birth?: string;
    account_status: string;
    verification_status: string;
    account_balance: number;
    virtual_balance: number;
    risk_tolerance: string;
    created_at: string;
    last_login?: string;
}

export interface LoginRequest {
    email: string;
    password: string;
    }

export interface RegisterRequest {
    email: string;
    password: string;
    password_confirm: string;
    first_name: string;
    last_name: string;
    phone_number?: string;
    date_of_birth?: string;
}

export interface AuthResponse {
    message: string;
    user: User;
    tokens: {
        access: string;
        refresh: string;
    };
}

export interface TokenResponse {
    access: string;
    refresh: string;
}