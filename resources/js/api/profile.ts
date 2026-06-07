import client from "./client";
import type { User } from "../types";

export const updateProfile = (data: {
    name: string;
    email: string;
    password?: string;
}) => client.put<User>("/profile", data).then((r) => r.data);
