import AppLayout from "../Layouts/AppLayout";
import { usePage } from "@inertiajs/react";
import type { PageProps } from "../types";
import { Code2, Star, Users, Upload } from "lucide-react";
import { Link } from "@inertiajs/react";

export default function Dashboard() {
    const { auth } = usePage<PageProps>().props;

    const cards = [
        {
            label: "Mis snippets",
            href: "/snippets",
            icon: Code2,
            color: "bg-violet-50 text-violet-600",
        },
        // {
        //     label: "Favoritos",
        //     href: "/snippets?favorites=true",
        //     icon: Star,
        //     color: "bg-amber-50 text-amber-600",
        // },
        // {
        //     label: "Importar",
        //     href: "/snippets?import=true",
        //     icon: Upload,
        //     color: "bg-teal-50 text-teal-600",
        // },
        ...(auth.user.role === "admin"
            ? [
                  {
                      label: "Usuarios",
                      href: "/users",
                      icon: Users,
                      color: "bg-blue-50 text-blue-600",
                  },
              ]
            : []),
    ];

    return (
        <AppLayout title={`Bienvenido, ${auth.user.name}`}>
            <div className="max-w-4xl mx-auto">
                <p className="text-gray-500 mb-8">¿Qué quieres hacer hoy?</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {cards.map(({ label, href, icon: Icon, color }) => (
                        <Link
                            key={href}
                            href={href}
                            className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow flex flex-col items-center gap-3 text-center"
                        >
                            <div
                                className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}
                            >
                                <Icon size={22} />
                            </div>
                            <span className="text-sm font-medium text-gray-700">
                                {label}
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
