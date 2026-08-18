"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Image from "next/image";

interface UploadedFile {
    file: File;
    preview: string;
}

interface DropZoneProps {
    label: string;
    icon: React.ReactNode;
    uploaded: UploadedFile | null;
    onDrop: (file: File) => void;
    onRemove: () => void;
    description: string;
}

function DropZone({ label, icon, uploaded, onDrop, onRemove, description }: DropZoneProps) {
    const handleDrop = useCallback(
        (acceptedFiles: File[]) => {
            if (acceptedFiles[0]) {
                onDrop(acceptedFiles[0]);
            }
        },
        [onDrop]
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop: handleDrop,
        accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp", ".gif"] },
        maxFiles: 1,
        maxSize: 10 * 1024 * 1024, // 10MB
    });

    return (
        <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
                {label}
            </label>
            <p className="text-xs text-slate-500 -mt-1">{description}</p>

            {uploaded ? (
                <div className="relative rounded-2xl overflow-hidden border-2 border-brand-500 shadow-md group">
                    <Image
                        src={uploaded.preview}
                        alt={label}
                        width={600}
                        height={200}
                        className="w-full h-48 object-cover"
                        unoptimized
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <button
                            type="button"
                            onClick={onRemove}
                            className="bg-red-500 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-red-600 transition-colors shadow-lg"
                        >
                            ✕ Kaldır
                        </button>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                        <p className="text-white text-xs font-medium truncate">
                            ✓ {uploaded.file.name}
                        </p>
                    </div>
                </div>
            ) : (
                <div
                    {...getRootProps()}
                    className={`relative flex flex-col items-center justify-center w-full h-44 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 ${isDragActive
                            ? "border-brand-500 bg-brand-50/50 scale-[1.01]"
                            : "border-slate-300 bg-slate-50/50 hover:border-brand-400 hover:bg-brand-50/30"
                        }`}
                >
                    <input {...getInputProps()} />
                    <div
                        className={`mb-3 p-3 rounded-xl transition-colors ${isDragActive ? "bg-brand-100 text-brand-600" : "bg-white text-slate-400"
                            } shadow-sm`}
                    >
                        {icon}
                    </div>
                    {isDragActive ? (
                        <p className="text-sm font-bold text-brand-600">Fotoğrafı bırakın!</p>
                    ) : (
                        <>
                            <p className="text-sm font-semibold text-slate-600">
                                Sürükleyin veya{" "}
                                <span className="text-brand-500 underline">dosya seçin</span>
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                                PNG, JPG, WEBP — Maks. 10MB
                            </p>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

export default function HomePage() {
    const router = useRouter();
    const [photo1, setPhoto1] = useState<UploadedFile | null>(null);
    const [photo2, setPhoto2] = useState<UploadedFile | null>(null);
    const [aciklama, setAciklama] = useState("");
    const [oneri, setOneri] = useState("");
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleDrop1 = useCallback((file: File) => {
        setPhoto1({ file, preview: URL.createObjectURL(file) });
    }, []);

    const handleDrop2 = useCallback((file: File) => {
        setPhoto2({ file, preview: URL.createObjectURL(file) });
    }, []);

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
    };

    const resetForm = () => {
        setPhoto1(null);
        setPhoto2(null);
        setAciklama("");
        setOneri("");
        setSubmitted(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!photo1 || !photo2) {
            toast.error("Lütfen her iki fotoğrafı da yükleyin.");
            return;
        }

        if (!aciklama.trim()) {
            toast.error("Lütfen açıklama alanını doldurun.");
            return;
        }

        setLoading(true);

        const toastId = toast.loading("Form gönderiliyor...");

        try {
            const formData = new FormData();
            formData.append("photo1", photo1.file);
            formData.append("photo2", photo2.file);
            formData.append("aciklama", aciklama);
            formData.append("oneri", oneri);

            const res = await fetch("/api/send", {
                method: "POST",
                body: formData,
            });

            const data = await res.json();

            if (data.success) {
                toast.success("Form başarıyla gönderildi! ✓", { id: toastId });
                setSubmitted(true);
            } else {
                toast.error(data.message || "Gönderim sırasında hata oluştu.", { id: toastId });
            }
        } catch {
            toast.error("Ağ hatası oluştu. Lütfen tekrar deneyin.", { id: toastId });
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="w-full max-w-lg text-center">
                    <div className="glass rounded-3xl shadow-2xl p-10">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-green-100 mb-6">
                            <svg
                                className="w-10 h-10 text-green-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-3">
                            Başarıyla Gönderildi!
                        </h2>
                        <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                            Sayım formunuz ve fotoğraflarınız e-posta ile iletildi.
                            Yeni bir sayım yapmak için aşağıdaki butona tıklayın.
                        </p>
                        <button
                            onClick={resetForm}
                            className="w-full py-3.5 px-6 rounded-xl font-semibold text-sm text-white shadow-lg"
                            style={{
                                background: "linear-gradient(135deg, #4f6ef7 0%, #764ba2 100%)",
                            }}
                        >
                            + Yeni Sayım Yap
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen py-6 px-4">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="glass rounded-2xl shadow-lg px-6 py-4 mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                            style={{
                                background: "linear-gradient(135deg, #4f6ef7 0%, #764ba2 100%)",
                            }}
                        >
                            <svg
                                className="w-4.5 h-4.5 text-white"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                                />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-base font-bold text-slate-800 leading-tight">
                                Sayım Sistemi
                            </h1>
                            <p className="text-xs text-slate-500">Ürün sayım ve raporlama</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors px-3 py-2 rounded-lg hover:bg-red-50"
                    >
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                            />
                        </svg>
                        Çıkış
                    </button>
                </div>

                {/* Form Card */}
                <div className="glass rounded-3xl shadow-xl p-6 sm:p-8">
                    <div className="mb-6">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="w-1 h-5 rounded-full bg-gradient-to-b from-brand-500 to-purple-500" />
                            <h2 className="text-lg font-bold text-slate-800">Yeni Sayım Formu</h2>
                        </div>
                        <p className="text-xs text-slate-500 ml-3">
                            Fotoğrafları yükleyin ve detayları girin, ardından gönderin.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Photo upload section */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <DropZone
                                label="Fotoğraf 1 — Sayım Listesi"
                                description="Stok sayım listesinin fotoğrafını yükleyin"
                                icon={
                                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                    </svg>
                                }
                                uploaded={photo1}
                                onDrop={handleDrop1}
                                onRemove={() => setPhoto1(null)}
                            />
                            <DropZone
                                label="Fotoğraf 2 — Ürün Yeri"
                                description="Ürünün raftaki/yerindeki fotoğrafını yükleyin"
                                icon={
                                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                }
                                uploaded={photo2}
                                onDrop={handleDrop2}
                                onRemove={() => setPhoto2(null)}
                            />
                        </div>

                        {/* Divider */}
                        <div className="border-t border-slate-100" />

                        {/* Text fields */}
                        <div className="space-y-5">
                            <div>
                                <label
                                    htmlFor="aciklama"
                                    className="block text-sm font-semibold text-slate-700 mb-2"
                                >
                                    Açıklama{" "}
                                    <span className="text-red-400 text-xs font-normal ml-1">* Zorunlu</span>
                                </label>
                                <textarea
                                    id="aciklama"
                                    value={aciklama}
                                    onChange={(e) => setAciklama(e.target.value)}
                                    rows={4}
                                    placeholder="Fotoğraflarla ilgili detayları buraya girin. (Ürün bilgisi, sayım tarihi, raf numarası vb.)"
                                    className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-white/70 text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent shadow-sm hover:border-slate-300 resize-none leading-relaxed"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="oneri"
                                    className="block text-sm font-semibold text-slate-700 mb-2"
                                >
                                    Öneri &amp; İstek
                                    <span className="text-slate-400 text-xs font-normal ml-1">(İsteğe Bağlı)</span>
                                </label>
                                <textarea
                                    id="oneri"
                                    value={oneri}
                                    onChange={(e) => setOneri(e.target.value)}
                                    rows={3}
                                    placeholder="Ek talep veya önerilerinizi buraya yazabilirsiniz..."
                                    className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-white/70 text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent shadow-sm hover:border-slate-300 resize-none leading-relaxed"
                                />
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 px-6 rounded-xl font-semibold text-sm text-white shadow-lg hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 text-base"
                            style={{
                                background: loading
                                    ? "#94a3b8"
                                    : "linear-gradient(135deg, #4f6ef7 0%, #764ba2 100%)",
                            }}
                        >
                            {loading ? (
                                <>
                                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Gönderiliyor...
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    Formu Gönder
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <p className="text-center text-slate-400 text-xs mt-6">
                    © 2024 Sayım Sistemi — Tüm hakları saklıdır.
                </p>
            </div>
        </div>
    );
}
