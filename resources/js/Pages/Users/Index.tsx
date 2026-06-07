import { useEffect, useState } from "react";
import AppLayout from "../../Layouts/AppLayout";
import { getUsers, createUser, updateUser, deleteUser, toggleUserActive } from "../../api/users";
import type { User } from "../../types";
import {
    Plus,
    Edit,
    Trash2,
    X,
    Shield,
    User as UserIcon,
    UserMinus,
    UserCheck,
} from "lucide-react";

interface UserForm {
    name: string;
    email: string;
    password: string;
    role: "admin" | "user";
}

const emptyForm: UserForm = { name: "", email: "", password: "", role: "user" };

export default function UsersIndex() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<User | null>(null);
    const [form, setForm] = useState<UserForm>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        getUsers()
            .then(setUsers)
            .finally(() => setLoading(false));
    }, []);

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setErrors({});
        setShowModal(true);
    };

    const openEdit = (user: User) => {
        setEditing(user);
        setForm({
            name: user.name,
            email: user.email,
            password: "",
            role: user.role,
        });
        setErrors({});
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditing(null);
        setForm(emptyForm);
        setErrors({});
    };

    const validate = (): boolean => {
        const errs: Record<string, string> = {};
        if (!form.name.trim()) errs.name = "El nombre es requerido";
        if (!form.email.trim()) errs.email = "El correo es requerido";
        if (!editing && !form.password)
            errs.password = "La contraseña es requerida";
        if (form.password && form.password.length < 8)
            errs.password = "Mínimo 8 caracteres";
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setSaving(true);
        try {
            if (editing) {
                const data: Partial<UserForm> = {
                    name: form.name,
                    email: form.email,
                    role: form.role,
                };
                if (form.password) data.password = form.password;
                const updated = await updateUser(editing.id, data);
                setUsers((prev) =>
                    prev.map((u) => (u.id === updated.id ? updated : u)),
                );
            } else {
                const created = await createUser(form);
                setUsers((prev) => [...prev, created]);
            }
            closeModal();
        } catch (err: any) {
            const msg = err?.response?.data?.message ?? "Error al guardar";
            setErrors({ general: msg });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (user: User) => {
        if (!confirm(`¿Eliminar/desactivar a "${user.name}"?`)) return;
        const res = (await deleteUser(user.id)) as any;

        if (res.data?.deactivated) {
            // Solo se desactivó, actualizamos en la lista
            setUsers((prev) =>
                prev.map((u) =>
                    u.id === user.id ? { ...u, is_active: false } : u,
                ),
            );
        } else {
            // Se eliminó por completo
            setUsers((prev) => prev.filter((u) => u.id !== user.id));
        }
    };

    const handleToggleActive = async (user: User) => {
        const updated = await toggleUserActive(user.id, !user.is_active);
        setUsers((prev) =>
            prev.map((u) => (u.id === updated.id ? updated : u)),
        );
    };

    return (
        <AppLayout title="Usuarios">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <p className="text-sm text-gray-500">
                        {users.length} usuarios registrados
                    </p>
                    <button
                        onClick={openCreate}
                        className="flex items-center cursor-pointer gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-violet-600 rounded-lg hover:bg-violet-700 transition-colors"
                    >
                        <Plus size={15} />
                        Nuevo usuario
                    </button>
                </div>

                {/* Table */}
                {loading ? (
                    <div className="space-y-3">
                        {[...Array(4)].map((_, i) => (
                            <div
                                key={i}
                                className="h-16 bg-gray-100 rounded-xl animate-pulse"
                            />
                        ))}
                    </div>
                ) : users.length === 0 ? (
                    <div className="text-center py-20 text-gray-400 text-sm">
                        No hay usuarios registrados
                    </div>
                ) : (
                    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-200 bg-gray-50">
                                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                                        Usuario
                                    </th>
                                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                                        Correo
                                    </th>
                                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                                        Rol
                                    </th>
                                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                                        Estado
                                    </th>
                                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                                        Registrado
                                    </th>
                                    <th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {users.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="hover:bg-gray-50 transition-colors"
                                    >
                                        {/* Avatar + name */}
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center shrink-0">
                                                    <span className="text-xs font-medium text-violet-700">
                                                        {user.name
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </span>
                                                </div>
                                                <span className="font-medium text-gray-900">
                                                    {user.name}
                                                </span>
                                            </div>
                                        </td>
                                        {/* Email */}
                                        <td className="px-4 py-3 text-gray-600">
                                            {user.email}
                                        </td>
                                        {/* Role */}
                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${
                                                    user.role === "admin"
                                                        ? "bg-violet-50 text-violet-700"
                                                        : "bg-gray-100 text-gray-600"
                                                }`}
                                            >
                                                {user.role === "admin" ? (
                                                    <Shield size={11} />
                                                ) : (
                                                    <UserIcon size={11} />
                                                )}
                                                {user.role}
                                            </span>
                                        </td>
                                        {/* Estado */}
                                        <td className="px-4 py-3">
                                            <span
                                                className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                                                    user.is_active
                                                        ? "bg-green-50 text-green-700"
                                                        : "bg-red-50 text-red-600"
                                                }`}
                                            >
                                                {user.is_active
                                                    ? "Activo"
                                                    : "Inactivo"}
                                            </span>
                                        </td>
                                        {/* Date */}
                                        <td className="px-4 py-3 text-gray-500">
                                            {new Date(
                                                user.created_at,
                                            ).toLocaleDateString("es-MX", {
                                                day: "2-digit",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </td>
                                        {/* Actions */}
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() =>
                                                        openEdit(user)
                                                    }
                                                    className="p-1.5 text-gray-400 cursor-pointer hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    title="Editar"
                                                >
                                                    <Edit size={15} />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleToggleActive(
                                                            user,
                                                        )
                                                    }
                                                    className={`p-1.5 cursor-pointer rounded-lg transition-colors ${
                                                        user.is_active
                                                            ? "text-gray-400 hover:text-amber-600 hover:bg-amber-50"
                                                            : "text-gray-400 hover:text-green-600 hover:bg-green-50"
                                                    }`}
                                                    title={
                                                        user.is_active
                                                            ? "Desactivar"
                                                            : "Reactivar"
                                                    }
                                                >
                                                    {user.is_active ? (
                                                        <UserMinus size={15} />
                                                    ) : (
                                                        <UserCheck size={15} />
                                                    )}
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleDelete(user)
                                                    }
                                                    className="p-1.5 text-gray-400 cursor-pointer hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
                        {/* Modal header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                            <h2 className="text-base font-semibold text-gray-900">
                                {editing ? "Editar usuario" : "Nuevo usuario"}
                            </h2>
                            <button
                                onClick={closeModal}
                                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Modal body */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {errors.general && (
                                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                                    {errors.general}
                                </div>
                            )}

                            {/* Nombre */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Nombre{" "}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            name: e.target.value,
                                        })
                                    }
                                    className={`w-full px-3.5 py-2.5 text-sm border rounded-lg outline-none transition-colors ${
                                        errors.name
                                            ? "border-red-300"
                                            : "border-gray-300 focus:border-violet-500"
                                    }`}
                                    placeholder="Juan Pérez"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Correo{" "}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            email: e.target.value,
                                        })
                                    }
                                    className={`w-full px-3.5 py-2.5 text-sm border rounded-lg outline-none transition-colors ${
                                        errors.email
                                            ? "border-red-300"
                                            : "border-gray-300 focus:border-violet-500"
                                    }`}
                                    placeholder="juan@ejemplo.com"
                                />
                                {errors.email && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            {/* Password */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Contraseña{" "}
                                    {editing && (
                                        <span className="text-gray-400 font-normal">
                                            (dejar vacío para no cambiar)
                                        </span>
                                    )}
                                    {!editing && (
                                        <span className="text-red-500"> *</span>
                                    )}
                                </label>
                                <input
                                    type="password"
                                    value={form.password}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            password: e.target.value,
                                        })
                                    }
                                    className={`w-full px-3.5 py-2.5 text-sm border rounded-lg outline-none transition-colors ${
                                        errors.password
                                            ? "border-red-300"
                                            : "border-gray-300 focus:border-violet-500"
                                    }`}
                                    placeholder="••••••••"
                                />
                                {errors.password && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            {/* Rol */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Rol
                                </label>
                                <div className="flex gap-3">
                                    {(["user", "admin"] as const).map((r) => (
                                        <label
                                            key={r}
                                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border cursor-pointer text-sm transition-colors ${
                                                form.role === r
                                                    ? "bg-violet-50 border-violet-400 text-violet-700 font-medium"
                                                    : "border-gray-300 text-gray-600 hover:bg-gray-50"
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="role"
                                                value={r}
                                                checked={form.role === r}
                                                onChange={() =>
                                                    setForm({
                                                        ...form,
                                                        role: r,
                                                    })
                                                }
                                                className="sr-only"
                                            />
                                            {r === "admin" ? (
                                                <Shield size={14} />
                                            ) : (
                                                <UserIcon size={14} />
                                            )}
                                            {r}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Buttons */}
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-5 py-2.5 text-sm font-medium text-white bg-violet-600 rounded-lg hover:bg-violet-700 transition-colors disabled:opacity-60"
                                >
                                    {saving
                                        ? "Guardando..."
                                        : editing
                                          ? "Actualizar"
                                          : "Crear usuario"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
