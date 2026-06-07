import client from "./client";
import type { Tag } from "../types";

export const getTags = () => client.get<Tag[]>("/tags").then((r) => r.data);
