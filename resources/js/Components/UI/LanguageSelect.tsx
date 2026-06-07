import { useEffect, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { LANGUAGES } from "../../constants/languages";

interface Props {
    value: string;
    onChange: (value: string) => void;
    options?: readonly string[];
    placeholder?: string;
    emptyLabel?: string;
    className?: string;
}

export default function LanguageSelect({
    value,
    onChange,
    options = LANGUAGES,
    placeholder = "Buscar lenguaje...",
    emptyLabel,
    className = "",
}: Props) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);

    const filtered = options.filter((option) =>
        option.toLowerCase().includes(query.toLowerCase()),
    );

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
                setQuery("");
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const selectOption = (option: string) => {
        onChange(option);
        setOpen(false);
        setQuery("");
    };

    const displayLabel = value || emptyLabel || "";
    const showEmptyOption = emptyLabel && !query;

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-violet-500 bg-white transition-colors text-left"
            >
                <span
                    className={`truncate ${!value && emptyLabel ? "text-gray-500" : "text-gray-700"}`}
                >
                    {displayLabel}
                </span>
                <ChevronDown
                    size={16}
                    className={`shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
                />
            </button>

            {open && (
                <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                    <div className="p-2 border-b border-gray-100">
                        <div className="relative">
                            <Search
                                size={14}
                                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder={placeholder}
                                autoFocus
                                className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-md outline-none focus:border-violet-500"
                            />
                        </div>
                    </div>

                    <ul className="max-h-52 overflow-y-auto py-1">
                        {showEmptyOption && (
                            <li>
                                <button
                                    type="button"
                                    onClick={() => selectOption("")}
                                    className={`w-full px-3 py-2 text-sm text-left transition-colors ${
                                        value === ""
                                            ? "bg-violet-50 text-violet-700 font-medium"
                                            : "text-gray-500 hover:bg-gray-50"
                                    }`}
                                >
                                    {emptyLabel}
                                </button>
                            </li>
                        )}
                        {filtered.length === 0 ? (
                            !showEmptyOption && (
                                <li className="px-3 py-2 text-sm text-gray-400">
                                    Sin resultados
                                </li>
                            )
                        ) : (
                            filtered.map((option) => (
                                <li key={option}>
                                    <button
                                        type="button"
                                        onClick={() => selectOption(option)}
                                        className={`w-full px-3 py-2 text-sm text-left transition-colors ${
                                            value === option
                                                ? "bg-violet-50 text-violet-700 font-medium"
                                                : "text-gray-700 hover:bg-gray-50"
                                        }`}
                                    >
                                        {option}
                                    </button>
                                </li>
                            ))
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
}
