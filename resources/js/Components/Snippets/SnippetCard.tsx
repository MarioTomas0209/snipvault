import { useEffect, useState } from "react";
import { Link } from "@inertiajs/react";
import { Star, Share2, Trash2, Edit, Copy, Check, Globe } from "lucide-react";
import type { Snippet } from "../../types";
import LanguageBadge from "../UI/LanguageBadge";
import {
    toggleFavorite,
    shareSnippet,
    deleteSnippet,
} from "../../api/snippets";

interface Props {
    snippet: Snippet;
    currentUserId: number;
    isAdmin: boolean;
    onDeleted: (id: number) => void;
    onFavoriteToggled: (id: number, favorited: boolean) => void;
}

export default function SnippetCard({
    snippet,
    currentUserId,
    isAdmin,
    onDeleted,
    onFavoriteToggled,
}: Props) {
    const [favorited, setFavorited] = useState(snippet.favorited ?? false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        setFavorited(snippet.favorited ?? false);
    }, [snippet.favorited]);
    const [sharing, setSharing] = useState(false);
    const [shareUrl, setShareUrl] = useState<string | null>(null);
    const canEdit = isAdmin || snippet.user_id === currentUserId;

    const handleCopy = () => {
        navigator.clipboard.writeText(snippet.code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleFavorite = async () => {
        const res = await toggleFavorite(snippet.id);
        setFavorited(res.favorited);
        onFavoriteToggled(snippet.id, res.favorited);
    };

    const handleShare = async () => {
        setSharing(true);
        try {
            const res = await shareSnippet(snippet.id, 7);
            setShareUrl(res.url);
            navigator.clipboard.writeText(res.url);
        } finally {
            setSharing(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm(`¿Eliminar "${snippet.title}"?`)) return;
        await deleteSnippet(snippet.id);
        onDeleted(snippet.id);
    };

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-shadow flex flex-col gap-3">
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                        {snippet.title}
                    </h3>
                    {snippet.description && (
                        <p className="text-xs text-gray-500 mt-0.5 truncate">
                            {snippet.description}
                        </p>
                    )}
                    {snippet.user &&
                        snippet.user_id !== currentUserId && (
                            <p className="text-xs text-gray-400 mt-0.5 truncate">
                                por {snippet.user.name}
                            </p>
                        )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                    {snippet.is_public && (
                        <span
                            className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-sky-50 text-sky-700"
                            title="Snippet público"
                        >
                            <Globe size={11} />
                            Público
                        </span>
                    )}
                    <LanguageBadge language={snippet.language} />
                </div>
            </div>

            {/* Code preview */}
            <div className="bg-gray-950 rounded-lg px-3 py-2 overflow-hidden">
                <pre className="text-xs text-gray-300 font-mono line-clamp-3 whitespace-pre-wrap break-all">
                    {snippet.code}
                </pre>
            </div>

            {/* Tags */}
            {snippet.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {snippet.tags.map((tag) => (
                        <span
                            key={tag.id}
                            className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full"
                        >
                            {tag.name}
                        </span>
                    ))}
                </div>
            )}

            {/* Share URL */}
            {shareUrl && (
                <div className="bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                    <p className="text-xs text-teal-700 font-medium mb-1">
                        Link copiado al portapapeles:
                    </p>
                    <p className="text-xs text-teal-600 break-all">
                        {shareUrl}
                    </p>
                </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                <div className="flex items-center gap-1">
                    <button
                        onClick={handleFavorite}
                        className={`p-1.5 cursor-pointer rounded-lg transition-colors ${
                            favorited
                                ? "text-amber-500 bg-amber-50"
                                : "text-gray-400 hover:text-amber-500 hover:bg-amber-50"
                        }`}
                        title="Favorito"
                    >
                        <Star
                            size={15}
                            fill={favorited ? "currentColor" : "none"}
                        />
                    </button>
                    <button
                        onClick={handleCopy}
                        className="p-1.5 cursor-pointer rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 transition-colors"
                        title="Copiar código"
                    >
                        {copied ? (
                            <Check size={15} className="text-green-500" />
                        ) : (
                            <Copy size={15} />
                        )}
                    </button>
                    <button
                        onClick={handleShare}
                        disabled={sharing}
                        className="p-1.5 cursor-pointer rounded-lg text-gray-400 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                        title="Compartir"
                    >
                        <Share2 size={15} />
                    </button>
                </div>
                {canEdit && (
                    <div className="flex items-center gap-1">
                        <Link
                            href={`/snippets/${snippet.id}/edit`}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title="Editar"
                        >
                            <Edit size={15} />
                        </Link>
                        <button
                            onClick={handleDelete}
                            className="p-1.5 cursor-pointer rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Eliminar"
                        >
                            <Trash2 size={15} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
