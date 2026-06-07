import axios from "axios";

const client = axios.create({
    baseURL: "/api",
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Requested-With": "XMLHttpRequest",
    },
    withCredentials: true,
    xsrfCookieName: "XSRF-TOKEN",
    xsrfHeaderName: "X-XSRF-TOKEN",
});

let csrfReady: Promise<void> | null = null;

const ensureCsrfCookie = () => {
    if (!csrfReady) {
        csrfReady = axios
            .get("/sanctum/csrf-cookie", { withCredentials: true })
            .then(() => undefined);
    }

    return csrfReady;
};

client.interceptors.request.use(async (config) => {
    if (!["get", "head", "options"].includes((config.method ?? "get").toLowerCase())) {
        await ensureCsrfCookie();
    }

    return config;
});

export default client;