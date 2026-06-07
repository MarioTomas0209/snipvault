import client from "./client";
import type { PaginatedResponse, Snippet } from "../types";

export type SnippetInput = {
    title?: string;
    description?: string | null;
    code?: string;
    language?: string;
    is_public?: boolean;
    tags: string[];
};

export const getSnippets = (params?: object) =>
    client
        .get<PaginatedResponse<Snippet>>("/snippets", { params })
        .then((r) => r.data);

export const getSnippet = (id: number) =>
    client.get<Snippet>(`/snippets/${id}`).then((r) => r.data);

export const createSnippet = (data: SnippetInput) =>
    client.post<Snippet>("/snippets", data).then((r) => r.data);

export const updateSnippet = (id: number, data: SnippetInput) =>
    client.put<Snippet>(`/snippets/${id}`, data).then((r) => r.data);

export const deleteSnippet = (id: number) => client.delete(`/snippets/${id}`);

export const toggleFavorite = (id: number) =>
    client
        .post<{ favorited: boolean }>(`/snippets/${id}/favorite`)
        .then((r) => r.data);

export const shareSnippet = (id: number, days = 7) =>
    client
        .post<{
            url: string;
            expires_at: string;
        }>(`/snippets/${id}/share`, { days })
        .then((r) => r.data);

export const importSnippets = (snippets: Partial<Snippet>[]) =>
    client.post("/snippets/import", { snippets }).then((r) => r.data);
