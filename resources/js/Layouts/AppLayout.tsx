import { Link, router } from "@inertiajs/react";
import { usePage } from "@inertiajs/react";
import { useState } from "react";
import type { PageProps } from "../types";
import {
    Code2,
    Star,
    Upload,
    Users,
    LogOut,
    Menu,
    X,
    ChevronRight,
    Home,
} from "lucide-react";

interface Props {
    children: React.ReactNode;
    title?: string;
}

export default function AppLayout({ children, title }: Props) {
    const { auth } = usePage<PageProps>().props;
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const logout = () => router.post("/logout");

    const navItems = [
        { href: "/", label: "Inicio", icon: Home },
        { href: "/snippets", label: "Snippets", icon: Code2 },
        {
            href: "/snippets/create",
            label: "Nuevo snippet",
            icon: ChevronRight,
        },
        // { href: "/snippets?favorites=true", label: "Favoritos", icon: Star },
        // { href: "/snippets?import=true", label: "Importar", icon: Upload },
        ...(auth.user.role === "admin"
            ? [{ href: "/users", label: "Usuarios", icon: Users }]
            : []),
    ];

    const currentPath = window.location.pathname;

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/* Sidebar */}
            <aside
                className={`${sidebarOpen ? "w-64" : "w-16"} transition-all duration-200 bg-white border-r border-gray-200 flex flex-col`}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200">
                    {sidebarOpen && (
                        <span className="text-lg font-semibold text-gray-900">
                            SnipVault
                        </span>
                    )}
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
                    >
                        {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>

                {/* Nav */}
                <nav className="flex-1 px-2 py-4 space-y-1">
                    {navItems.map(({ href, label, icon: Icon }) => {
                        const active = currentPath === href.split("?")[0];
                        return (
                            <Link
                                key={href}
                                href={href}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                                    active
                                        ? "bg-violet-50 text-violet-700 font-medium"
                                        : "text-gray-600 hover:bg-gray-100"
                                }`}
                            >
                                <Icon size={18} className="shrink-0" />
                                {sidebarOpen && <span>{label}</span>}
                            </Link>
                        );
                    })}
                </nav>

                {/* User */}
                <div className="border-t border-gray-200 p-3">
                    <div
                        className={`flex items-center gap-2 ${!sidebarOpen && "justify-center"}`}
                    >
                        <Link
                            href="/profile"
                            title="Editar perfil"
                            className={`flex items-center gap-3 flex-1 min-w-0 px-2 py-2 rounded-lg transition-colors hover:bg-gray-50 ${
                                currentPath === "/profile"
                                    ? "bg-violet-50"
                                    : ""
                            } ${!sidebarOpen && "justify-center flex-none"}`}
                        >
                            <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center shrink-0">
                                <span className="text-xs font-medium text-violet-700">
                                    {auth.user.name.charAt(0).toUpperCase()}
                                </span>
                            </div>
                            {sidebarOpen && (
                                <div className="flex-1 min-w-0 text-left">
                                    <p className="text-sm font-medium text-gray-900 truncate">
                                        {auth.user.name}
                                    </p>
                                    <p className="text-xs text-gray-500 truncate">
                                        {auth.user.role}
                                    </p>
                                </div>
                            )}
                        </Link>
                        {sidebarOpen && (
                            <button
                                onClick={logout}
                                className="p-1.5 shrink-0 text-gray-400 hover:text-red-500 transition-colors"
                                title="Cerrar sesión"
                            >
                                <LogOut size={16} />
                            </button>
                        )}
                    </div>
                </div>
            </aside>

            {/* Main */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {title && (
                    <header className="bg-white border-b border-gray-200 px-6 py-4">
                        <h1 className="text-xl font-semibold text-gray-900">
                            {title}
                        </h1>
                    </header>
                )}
                <main className="flex-1 overflow-y-auto p-6">{children}</main>
            </div>
        </div>
    );
}
