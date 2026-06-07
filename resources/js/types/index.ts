import type { PageProps as InertiaPageProps } from "@inertiajs/core";

export interface User {
    id: number;
    name: string;
    email: string;
    role: "admin" | "user";
    created_at: string;
    is_active: boolean;
}

export interface Tag {
    id: number;
    name: string;
    snippets_count?: number;
}

export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export interface Snippet {
    id: number;
    user_id: number;
    title: string;
    description: string | null;
    code: string;
    language: string;
    is_public: boolean;
    created_at: string;
    updated_at: string;
    tags: Tag[];
    user?: { id: number; name: string };
    favorited?: boolean;
}

export interface PageProps extends InertiaPageProps {
    auth: {
        user: User;
    };
}
