import { useState } from "react";
import { router, usePage } from "@inertiajs/react";
import AppLayout from "../Layouts/AppLayout";
import { updateProfile } from "../api/profile";
import type { PageProps } from "../types";
import { Shield, User as UserIcon } from "lucide-react";

export default function Profile() {
    const { auth } = usePage<PageProps>().props;
    const [name, setName] = useState(auth.user.name);
    const [email, setEmail] = useState(auth.user.email);
    const [password, setPassword] = useState("");
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [success, setSuccess] = useState(false);

    const validate = (): boolean => {
        const errs: Record<string, string> = {};
        if (!name.trim()) errs.name = "El nombre es requerido";
        if (!email.trim()) errs.email = "El correo es requerido";
        if (password && password.length < 8)
            errs.password = "Mínimo 8 caracteres";
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSuccess(false);
        if (!validate()) return;

        setSaving(true);
        try {
            const data: { name: string; email: string; password?: string } = {
                name,
                email,
            };
            if (password) data.password = password;

            await updateProfile(data);
            setPassword("");
            setSuccess(true);
            router.reload();
        } catch (err: unknown) {
            const msg =
                (err as { response?: { data?: { message?: string } } })
                    ?.response?.data?.message ?? "Error al guardar el perfil";
            setErrors({ general: msg });
        } finally {
            setSaving(false);
        }
    };

    return (
        <AppLayout title="Mi perfil">
            <div className="max-w-lg mx-auto">
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                        <div className="w-14 h-14 rounded-full bg-violet-100 flex items-center justify-center shrink-0">
                            <span className="text-lg font-medium text-violet-700">
                                {auth.user.name.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <div>
                            <p className="text-base font-medium text-gray-900">
                                {auth.user.name}
                            </p>
                            <span
                                className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full mt-1 ${
                                    auth.user.role === "admin"
                                        ? "bg-violet-50 text-violet-700"
                                        : "bg-gray-100 text-gray-600"
                                }`}
                            >
                                {auth.user.role === "admin" ? (
                                    <Shield size={11} />
                                ) : (
                                    <UserIcon size={11} />
                                )}
                                {auth.user.role}
                            </span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {errors.general && (
                            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                                {errors.general}
                            </div>
                        )}

                        {success && (
                            <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3">
                                Perfil actualizado correctamente
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Nombre <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className={`w-full px-3.5 py-2.5 text-sm border rounded-lg outline-none transition-colors ${
                                    errors.name
                                        ? "border-red-300"
                                        : "border-gray-300 focus:border-violet-500"
                                }`}
                            />
                            {errors.name && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Correo <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={`w-full px-3.5 py-2.5 text-sm border rounded-lg outline-none transition-colors ${
                                    errors.email
                                        ? "border-red-300"
                                        : "border-gray-300 focus:border-violet-500"
                                }`}
                            />
                            {errors.email && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Nueva contraseña{" "}
                                <span className="text-gray-400 font-normal">
                                    (opcional)
                                </span>
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Dejar vacío para no cambiar"
                                className={`w-full px-3.5 py-2.5 text-sm border rounded-lg outline-none transition-colors ${
                                    errors.password
                                        ? "border-red-300"
                                        : "border-gray-300 focus:border-violet-500"
                                }`}
                            />
                            {errors.password && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-5 py-2.5 text-sm font-medium text-white bg-violet-600 rounded-lg hover:bg-violet-700 transition-colors disabled:opacity-60"
                            >
                                {saving ? "Guardando..." : "Guardar cambios"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
