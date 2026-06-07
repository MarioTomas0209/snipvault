import { useEffect, useState } from "react";
import AppLayout from "../../Layouts/AppLayout";
import { router, usePage } from "@inertiajs/react";
import { getSnippet, updateSnippet } from "../../api/snippets";
import CodeMirror from "@uiw/react-codemirror";
import { oneDark } from "@codemirror/theme-one-dark";
import { javascript } from "@codemirror/lang-javascript";
import { php } from "@codemirror/lang-php";
import { sql } from "@codemirror/lang-sql";
import { X, Plus } from "lucide-react";
import { LANGUAGES } from "../../constants/languages";
import type { PageProps as AppPageProps } from "../../types";

const languageExtension = (lang: string) => {
    if (lang === "javascript" || lang === "typescript")
        return javascript({ typescript: lang === "typescript" });
    if (lang === "php") return php();
    if (lang === "sql") return sql();
    return javascript();
};

interface EditPageProps extends AppPageProps {
    id: string;
}

export default function EditSnippet() {
    const { id } = usePage<EditPageProps>().props;
    const snippetId = Number(id);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [code, setCode] = useState("");
    const [language, setLanguage] = useState("php");
    const [isPublic, setIsPublic] = useState(false);
    const [tagInput, setTagInput] = useState("");
    const [tags, setTags] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        getSnippet(snippetId)
            .then((snippet) => {
                setTitle(snippet.title);
                setDescription(snippet.description ?? "");
                setCode(snippet.code);
                setLanguage(snippet.language);
                setIsPublic(snippet.is_public);
                setTags(snippet.tags.map((t) => t.name));
            })
            .catch(() => {
                setErrors({ general: "No se pudo cargar el snippet" });
            })
            .finally(() => setLoading(false));
    }, [snippetId]);

    const addTag = () => {
        const tag = tagInput.trim().toLowerCase();
        if (tag && !tags.includes(tag)) {
            setTags([...tags, tag]);
        }
        setTagInput("");
    };

    const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));

    const handleTagKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addTag();
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});

        const errs: Record<string, string> = {};
        if (!title.trim()) errs.title = "El título es requerido";
        if (!code.trim()) errs.code = "El código es requerido";
        if (!language) errs.language = "El lenguaje es requerido";
        if (Object.keys(errs).length) return setErrors(errs);

        setSaving(true);
        try {
            await updateSnippet(snippetId, {
                title,
                description,
                code,
                language,
                is_public: isPublic,
                tags,
            });
            router.visit("/snippets");
        } catch {
            setErrors({ general: "Error al guardar el snippet" });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <AppLayout title="Editar snippet">
                <div className="max-w-3xl mx-auto">
                    <div className="bg-white border border-gray-200 rounded-xl p-8 animate-pulse h-96" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout title="Editar snippet">
            <div className="max-w-3xl mx-auto">
                <form onSubmit={handleSubmit} className="space-y-5">
                    {errors.general && (
                        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                            {errors.general}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Título <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ej. Sanctum auth middleware"
                            className={`w-full px-3.5 py-2.5 text-sm border rounded-lg outline-none transition-colors ${
                                errors.title
                                    ? "border-red-300 focus:border-red-500"
                                    : "border-gray-300 focus:border-violet-500"
                            }`}
                        />
                        {errors.title && (
                            <p className="mt-1 text-xs text-red-600">
                                {errors.title}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Descripción{" "}
                            <span className="text-gray-400 font-normal">
                                (opcional)
                            </span>
                        </label>
                        <input
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Breve descripción del snippet"
                            className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-violet-500 transition-colors"
                        />
                    </div>

                    <div className="flex gap-4">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Lenguaje <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-violet-500 bg-white transition-colors"
                            >
                                {LANGUAGES.map((l) => (
                                    <option key={l} value={l}>
                                        {l}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-end pb-2.5">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={isPublic}
                                    onChange={(e) =>
                                        setIsPublic(e.target.checked)
                                    }
                                    className="w-4 h-4 rounded border-gray-300 text-violet-600"
                                />
                                <span className="text-sm text-gray-700">
                                    Público
                                </span>
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Tags{" "}
                            <span className="text-gray-400 font-normal">
                                (opcional)
                            </span>
                        </label>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                            {tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="flex items-center gap-1 text-xs bg-violet-50 text-violet-700 px-2.5 py-1 rounded-full"
                                >
                                    {tag}
                                    <button
                                        type="button"
                                        onClick={() => removeTag(tag)}
                                        className="hover:text-violet-900"
                                    >
                                        <X size={11} />
                                    </button>
                                </span>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={handleTagKeyDown}
                                placeholder="Escribe un tag y presiona Enter"
                                className="flex-1 px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-violet-500 transition-colors"
                            />
                            <button
                                type="button"
                                onClick={addTag}
                                className="px-3 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                            >
                                <Plus size={16} />
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Código <span className="text-red-500">*</span>
                        </label>
                        <div
                            className={`rounded-lg overflow-hidden border ${errors.code ? "border-red-300" : "border-gray-300"}`}
                        >
                            <CodeMirror
                                value={code}
                                height="320px"
                                theme={oneDark}
                                extensions={[languageExtension(language)]}
                                onChange={setCode}
                            />
                        </div>
                        {errors.code && (
                            <p className="mt-1 text-xs text-red-600">
                                {errors.code}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => router.visit("/snippets")}
                            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Cancelar
                        </button>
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
        </AppLayout>
    );
}
