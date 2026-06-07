import client from "./client";
import type { User } from "../types";

export const getUsers = () => client.get<User[]>("/users").then((r) => r.data);

export const createUser = (data: {
    name: string;
    email: string;
    password: string;
    role: string;
}) => client.post<User>("/users", data).then((r) => r.data);

export const updateUser = (
    id: number,
    data: Partial<User> & { password?: string },
) => client.put<User>(`/users/${id}`, data).then((r) => r.data);

export const deleteUser = (id: number) => client.delete(`/users/${id}`);

export const toggleUserActive = (id: number, is_active: boolean) =>
    client.put<User>(`/users/${id}`, { is_active }).then((r) => r.data);
