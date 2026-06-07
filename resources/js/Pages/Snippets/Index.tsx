import { useEffect, useState } from "react";
import AppLayout from "../../Layouts/AppLayout";
import SnippetCard from "../../Components/Snippets/SnippetCard";
import ImportModal from "../../Components/Snippets/ImportModal";
import { getSnippets } from "../../api/snippets";
import { getTags } from "../../api/tags";
import { usePage, Link } from "@inertiajs/react";
import type { PageProps, Snippet, Tag } from "../../types";
import { Search, Plus, Upload, User, ChevronLeft, ChevronRight } from "lucide-react";
import LanguageSelect from "../../Components/UI/LanguageSelect";

export default function SnippetsIndex() {
    const { auth } = usePage<PageProps>().props;
    const [snippets, setSnippets] = useState<Snippet[]>([]);
    const [tags, setTags] = useState<Tag[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedLang, setSelectedLang] = useState("");
    const [selectedTag, setSelectedTag] = useState("");
    const [onlyFavorites, setOnlyFavorites] = useState(false);
    const [onlyMine, setOnlyMine] = useState(false);
    const [showImport, setShowImport] = useState(false);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 12,
        total: 0,
    });

    const loadSnippets = async () => {
        setLoading(true);
        try {
            const params: Record<string, string | boolean | number> = { page };
            if (search) params.search = search;
            if (selectedLang) params.language = selectedLang;
            if (selectedTag) params.tag = selectedTag;
            if (onlyFavorites) params.favorites = true;
            if (onlyMine) params.mine = true;

            const data = await getSnippets(params);
            setSnippets(data.data);
            setPagination({
                current_page: data.current_page,
                last_page: data.last_page,
                per_page: data.per_page,
                total: data.total,
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getTags().then(setTags);
    }, []);

    useEffect(() => {
        setPage(1);
    }, [search, selectedLang, selectedTag, onlyFavorites, onlyMine]);

    useEffect(() => {
        const timeout = setTimeout(loadSnippets, 300);
        return () => clearTimeout(timeout);
    }, [search, selectedLang, selectedTag, onlyFavorites, onlyMine, page]);

    const handleDeleted = (id: number) => {
        if (snippets.length === 1 && page > 1) {
            setPage((p) => p - 1);
            return;
        }

        setSnippets((prev) => prev.filter((s) => s.id !== id));
        setPagination((prev) => ({
            ...prev,
            total: Math.max(0, prev.total - 1),
        }));
    };

    const handleFavoriteToggled = (id: number, favorited: boolean) =>
        setSnippets((prev) =>
            prev.map((s) => (s.id === id ? { ...s, favorited } : s)),
        );

    const handleImported = () => {
        setPage(1);
        loadSnippets();
    };

    const rangeFrom =
        pagination.total === 0
            ? 0
            : (pagination.current_page - 1) * pagination.per_page + 1;
    const rangeTo = Math.min(
        pagination.current_page * pagination.per_page,
        pagination.total,
    );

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
                    <LanguageSelect
                        value={selectedLang}
                        onChange={setSelectedLang}
                        emptyLabel="Todos los lenguajes"
                        className="min-w-44"
                    />

                    <LanguageSelect
                        value={selectedTag}
                        onChange={setSelectedTag}
                        options={tags.map((t) => t.name)}
                        placeholder="Buscar tag..."
                        emptyLabel="Todos los tags"
                        className="min-w-44"
                    />

                    <button
                        onClick={() => setOnlyMine(!onlyMine)}
                        className={`cursor-pointer flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                            onlyMine
                                ? "bg-violet-50 text-violet-700 border-violet-300"
                                : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                        }`}
                    >
                        <User size={14} />
                        Míos
                    </button>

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
                <>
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

                    {pagination.last_page > 1 && (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6 pt-4 border-t border-gray-200">
                            <p className="text-sm text-gray-500">
                                Mostrando {rangeFrom}–{rangeTo} de{" "}
                                {pagination.total} snippets
                            </p>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() =>
                                        setPage((p) => Math.max(1, p - 1))
                                    }
                                    disabled={page <= 1}
                                    className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <ChevronLeft size={16} />
                                    Anterior
                                </button>
                                <span className="text-sm text-gray-600 px-2">
                                    Página {pagination.current_page} de{" "}
                                    {pagination.last_page}
                                </span>
                                <button
                                    onClick={() =>
                                        setPage((p) =>
                                            Math.min(
                                                pagination.last_page,
                                                p + 1,
                                            ),
                                        )
                                    }
                                    disabled={page >= pagination.last_page}
                                    className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Siguiente
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </>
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
