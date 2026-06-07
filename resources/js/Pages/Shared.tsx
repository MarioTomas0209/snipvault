import { useEffect, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { oneDark } from "@codemirror/theme-one-dark";
import { javascript } from "@codemirror/lang-javascript";
import { php } from "@codemirror/lang-php";
import { sql } from "@codemirror/lang-sql";
import { Copy, Check, Code2, AlertCircle, Clock } from "lucide-react";
import LanguageBadge from "../Components/UI/LanguageBadge";
import type { Snippet } from "../types";
import axios from "axios";

const languageExtension = (lang: string) => {
    if (lang === "javascript" || lang === "typescript")
        return javascript({ typescript: lang === "typescript" });
    if (lang === "php") return php();
    if (lang === "sql") return sql();
    return javascript();
};

export default function Shared({ token }: { token: string }) {
    const [snippet, setSnippet] = useState<Snippet | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [expired, setExpired] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        axios
            .get(`/api/shared/${token}`)
            .then((res) => setSnippet(res.data))
            .catch((err) => {
                if (err.response?.status === 410) {
                    setExpired(true);
                } else {
                    setError("Snippet no encontrado o link inválido.");
                }
            })
            .finally(() => setLoading(false));
    }, [token]);

    const handleCopy = () => {
        if (!snippet) return;
        navigator.clipboard.writeText(snippet.code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navbar mínimo */}
            <header className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="max-w-4xl mx-auto flex items-center gap-2">
                    <div className="w-7 h-7 bg-violet-600 rounded-lg flex items-center justify-center">
                        <Code2 size={15} className="text-white" />
                    </div>
                    <span className="text-base font-semibold text-gray-900">
                        SnipVault
                    </span>
                    <span className="text-gray-300 mx-1">·</span>
                    <span className="text-sm text-gray-500">
                        Snippet compartido
                    </span>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-6 py-10">
                {/* Loading */}
                {loading && (
                    <div className="space-y-4 animate-pulse">
                        <div className="h-8 bg-gray-200 rounded-lg w-1/2" />
                        <div className="h-4 bg-gray-200 rounded w-1/3" />
                        <div className="h-96 bg-gray-200 rounded-xl" />
                    </div>
                )}

                {/* Expirado */}
                {expired && (
                    <div className="text-center py-20">
                        <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Clock size={24} className="text-amber-600" />
                        </div>
                        <h2 className="text-lg font-semibold text-gray-900 mb-2">
                            Link expirado
                        </h2>
                        <p className="text-sm text-gray-500">
                            Este link de compartir ya no es válido.
                        </p>
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div className="text-center py-20">
                        <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <AlertCircle size={24} className="text-red-500" />
                        </div>
                        <h2 className="text-lg font-semibold text-gray-900 mb-2">
                            No encontrado
                        </h2>
                        <p className="text-sm text-gray-500">{error}</p>
                    </div>
                )}

                {/* Snippet */}
                {snippet && (
                    <div className="space-y-5">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <h1 className="text-2xl font-semibold text-gray-900">
                                        {snippet.title}
                                    </h1>
                                    <LanguageBadge
                                        language={snippet.language}
                                    />
                                </div>
                                {snippet.description && (
                                    <p className="text-sm text-gray-500">
                                        {snippet.description}
                                    </p>
                                )}
                                <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                                    {snippet.user && (
                                        <span>Por {snippet.user.name}</span>
                                    )}
                                    <span>
                                        {new Date(
                                            snippet.created_at,
                                        ).toLocaleDateString("es-MX", {
                                            day: "2-digit",
                                            month: "long",
                                            year: "numeric",
                                        })}
                                    </span>
                                </div>
                            </div>

                            {/* Copy button */}
                            <button
                                onClick={handleCopy}
                                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border transition-colors shrink-0 ${
                                    copied
                                        ? "bg-green-50 text-green-700 border-green-300"
                                        : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                                }`}
                            >
                                {copied ? (
                                    <>
                                        <Check size={14} /> Copiado
                                    </>
                                ) : (
                                    <>
                                        <Copy size={14} /> Copiar código
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Tags */}
                        {snippet.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                                {snippet.tags.map((tag) => (
                                    <span
                                        key={tag.id}
                                        className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full"
                                    >
                                        {tag.name}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Editor */}
                        <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                            <div className="bg-gray-900 px-4 py-2.5 flex items-center justify-between border-b border-gray-700">
                                <span className="text-xs text-gray-400 font-mono">
                                    {snippet.language}
                                </span>
                                <div className="flex gap-1.5">
                                    <div className="w-3 h-3 rounded-full bg-gray-600" />
                                    <div className="w-3 h-3 rounded-full bg-gray-600" />
                                    <div className="w-3 h-3 rounded-full bg-gray-600" />
                                </div>
                            </div>
                            <CodeMirror
                                value={snippet.code}
                                theme={oneDark}
                                extensions={[
                                    languageExtension(snippet.language),
                                ]}
                                editable={false}
                                basicSetup={{
                                    lineNumbers: true,
                                    foldGutter: false,
                                }}
                            />
                        </div>

                        {/* Footer */}
                        <p className="text-xs text-center text-gray-400 pt-4">
                            Compartido desde{" "}
                            <a
                                href="/"
                                className="text-violet-600 hover:underline"
                            >
                                SnipVault
                            </a>
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}
