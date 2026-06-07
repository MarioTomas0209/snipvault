import { useEffect, useState } from "react";
import AppLayout from "../../Layouts/AppLayout";
import SnippetCard from "../../Components/Snippets/SnippetCard";
import ImportModal from "../../Components/Snippets/ImportModal";
import { getSnippets } from "../../api/snippets";
import { getTags } from "../../api/tags";
import { usePage, Link } from "@inertiajs/react";
import type { PageProps, Snippet, Tag } from "../../types";
import { Search, Plus, Upload } from "lucide-react";
import { LANGUAGES } from "../../constants/languages";

export default function SnippetsIndex() {
    const { auth } = usePage<PageProps>().props;
    const [snippets, setSnippets] = useState<Snippet[]>([]);
    const [tags, setTags] = useState<Tag[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedLang, setSelectedLang] = useState("");
    const [selectedTag, setSelectedTag] = useState("");
    const [onlyFavorites, setOnlyFavorites] = useState(false);
    const [showImport, setShowImport] = useState(false);

    const loadSnippets = async () => {
        setLoading(true);
        try {
            const params: Record<string, string | boolean> = {};
            if (search) params.search = search;
            if (selectedLang) params.language = selectedLang;
            if (selectedTag) params.tag = selectedTag;
            if (onlyFavorites) params.favorites = true;
            const data = await getSnippets(params);
            setSnippets(data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getTags().then(setTags);
    }, []);

    useEffect(() => {
        const timeout = setTimeout(loadSnippets, 300);
        return () => clearTimeout(timeout);
    }, [search, selectedLang, selectedTag, onlyFavorites]);

    const handleDeleted = (id: number) =>
        setSnippets((prev) => prev.filter((s) => s.id !== id));

    const handleFavoriteToggled = (id: number, favorited: boolean) =>
        setSnippets((prev) =>
            prev.map((s) => (s.id === id ? { ...s, favorited } : s)),
        );

    const handleImported = (imported: Snippet[]) =>
        setSnippets((prev) => [...imported, ...prev]);

    return (
        <AppLayout title="Snippets">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                {/* Search */}
                <div className="relative flex-1">
                    <Search
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                        type="text"
                        placeholder="Buscar por título, código..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-violet-500 transition-colors"
                    />
                </div>

                {/* Filters */}
                <div className="flex gap-2">
                    <select
                        value={selectedLang}
                        onChange={(e) => setSelectedLang(e.target.value)}
                        className="text-sm border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:border-violet-500 bg-white text-gray-600"
                    >
                        <option value="">Todos los lenguajes</option>
                        {LANGUAGES.map((l) => (
                            <option key={l} value={l}>
                                {l}
                            </option>
                        ))}
                    </select>

                    <select
                        value={selectedTag}
                        onChange={(e) => setSelectedTag(e.target.value)}
                        className="text-sm border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:border-violet-500 bg-white text-gray-600"
                    >
                        <option value="">Todos los tags</option>
                        {tags.map((t) => (
                            <option key={t.id} value={t.name}>
                                {t.name}
                            </option>
                        ))}
                    </select>

                    <button
                        onClick={() => setOnlyFavorites(!onlyFavorites)}
                        className={`cursor-pointer px-3 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                            onlyFavorites
                                ? "bg-amber-50 text-amber-700 border-amber-300"
                                : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                        }`}
                    >
                        ★ Favoritos
                    </button>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowImport(true)}
                        className="cursor-pointer flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <Upload size={15} />
                        Importar
                    </button>
                    <Link
                        href="/snippets/create"
                        className="flex items-center cursor-pointer gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-violet-600 rounded-lg hover:bg-violet-700 transition-colors"
                    >
                        <Plus size={15} />
                        Nuevo
                    </Link>
                </div>
            </div>

            {/* Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className="bg-white border border-gray-200 rounded-xl p-4 animate-pulse h-48"
                        />
                    ))}
                </div>
            ) : snippets.length === 0 ? (
                <div className="text-center py-20">
                    <p className="text-gray-400 text-sm">
                        No se encontraron snippets
                    </p>
                    <Link
                        href="/snippets/create"
                        className="mt-3 inline-block text-sm text-violet-600 hover:underline"
                    >
                        Crear el primero
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {snippets.map((snippet) => (
                        <SnippetCard
                            key={snippet.id}
                            snippet={snippet}
                            currentUserId={auth.user.id}
                            isAdmin={auth.user.role === "admin"}
                            onDeleted={handleDeleted}
                            onFavoriteToggled={handleFavoriteToggled}
                        />
                    ))}
                </div>
            )}

            {showImport && (
                <ImportModal
                    onClose={() => setShowImport(false)}
                    onImported={handleImported}
                />
            )}
        </AppLayout>
    );
}
