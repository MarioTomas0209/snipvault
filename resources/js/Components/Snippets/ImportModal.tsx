import { useState, useRef } from "react";
import { X, Upload, AlertCircle, CheckCircle } from "lucide-react";
import { importSnippets } from "../../api/snippets";
import type { Snippet } from "../../types";

interface Props {
    onClose: () => void;
    onImported: (snippets: Snippet[]) => void;
}

export default function ImportModal({ onClose, onImported }: Props) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<number | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setError(null);
        setLoading(true);

        try {
            const text = await file.text();
            const json = JSON.parse(text);

            if (!Array.isArray(json)) {
                setError("El archivo debe contener un array de snippets.");
                return;
            }

            const res = await importSnippets(json);
            setSuccess(res.imported);
            onImported(res.snippets);
        } catch {
            setError(
                "Error al procesar el archivo. Verifica que sea un JSON válido.",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <h2 className="text-base font-semibold text-gray-900">
                        Importar snippets
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                    {!success ? (
                        <>
                            <p className="text-sm text-gray-600">
                                Sube un archivo{" "}
                                <span className="font-mono bg-gray-100 px-1 rounded">
                                    .json
                                </span>{" "}
                                con tus snippets.
                            </p>

                            {/* Formato esperado */}
                            <div className="bg-gray-950 rounded-lg p-3">
                                <pre className="text-xs text-gray-300 font-mono">{`[
  {
    "title": "Mi snippet",
    "code": "echo 'hola';",
    "language": "php",
    "description": "Opcional",
    "tags": ["php", "helpers"]
  }
]`}</pre>
                            </div>

                            {error && (
                                <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
                                    <AlertCircle
                                        size={16}
                                        className="text-red-500 mt-0.5 shrink-0"
                                    />
                                    <p className="text-sm text-red-700">
                                        {error}
                                    </p>
                                </div>
                            )}

                            <input
                                ref={fileRef}
                                type="file"
                                accept=".json"
                                onChange={handleFile}
                                className="hidden"
                            />
                            <button
                                onClick={() => fileRef.current?.click()}
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 bg-violet-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-violet-700 transition-colors disabled:opacity-60"
                            >
                                <Upload size={16} />
                                {loading
                                    ? "Importando..."
                                    : "Seleccionar archivo JSON"}
                            </button>
                        </>
                    ) : (
                        <div className="text-center py-4">
                            <CheckCircle
                                size={40}
                                className="text-green-500 mx-auto mb-3"
                            />
                            <p className="text-base font-medium text-gray-900">
                                {success} snippets importados
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                                Ya aparecen en tu lista
                            </p>
                            <button
                                onClick={onClose}
                                className="mt-4 bg-violet-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-violet-700"
                            >
                                Cerrar
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
