
"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "../../../lib/i18n";
import {
  analyzePlantImage,
  type PlantPrediction,
} from "../../../lib/api";

export default function AnalysisPage() {
  const { t } = useLang();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<PlantPrediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (preview) URL.revokeObjectURL(preview);

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setResult(null);
    setError("");
  }

  async function handleAnalyze() {
    if (!file) return;

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const prediction = await analyzePlantImage(file);
      setResult(prediction);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Analysis failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function formatClassName(value: string) {
    return value
      .replace(/___/g, " - ")
      .replace(/_/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <div>
        <h1 className="text-2xl font-bold text-[#173f35]">
          {t("nav_analysis")}
        </h1>
        <p className="mt-2 text-sm text-[#607a74]">
          {t("import_desc")}
        </p>
      </div>

      <div className="rounded-2xl border border-[#dce9e3] bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-[#173f35]">
            {t("take_photo")}
          </h2>
          <p className="mt-1 text-sm text-[#71857f]">
            {t("import_desc")}
          </p>
        </div>

        <div className="flex flex-col items-center gap-5">
          {preview ? (
            <div className="w-full max-w-md overflow-hidden rounded-xl border border-[#dce9e3]">
              <img
                src={preview}
                alt="Plant preview"
                className="h-64 w-full object-contain bg-[#f5f8f6]"
              />
            </div>
          ) : (
            <div className="flex h-64 w-full max-w-md flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#b9d2c5] bg-[#f7faf8]">
              <span className="text-5xl">🌿</span>
              <p className="mt-3 text-sm text-[#607a74]">
                {t("import_image")}
              </p>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileChange}
            />

            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="rounded-xl border border-[#247653] px-5 py-3 font-medium text-[#247653] transition hover:bg-[#edf7f1]"
            >
              📷 {t("take_photo")}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl border border-[#247653] px-5 py-3 font-medium text-[#247653] transition hover:bg-[#edf7f1]"
            >
              📁 {t("import_image")}
            </button>
          </div>

          {file && (
            <p className="text-sm text-[#607a74]">
              {file.name}
            </p>
          )}

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!file || loading}
            className="w-full max-w-md rounded-xl bg-[#247653] px-6 py-3.5 font-semibold text-white transition hover:bg-[#195c40] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Analyse en cours..." : `🔍 ${t("analyze")}`}
          </button>

          {loading && (
            <p className="text-sm text-[#607a74]">
              Analyse de votre image, veuillez patienter...
            </p>
          )}

          {error && (
            <div className="w-full rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}
        </div>
      </div>

      {result && (
        <div className="space-y-5 rounded-2xl border border-[#dce9e3] bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-xl font-bold text-[#173f35]">
            {t("disease_detected")}
          </h2>

          <div className="rounded-xl bg-[#edf7f1] p-5">
            <p className="text-sm text-[#607a74]">
              {t("disease_detected")}
            </p>

            <h3 className="mt-2 text-xl font-bold text-[#176342]">
              {formatClassName(result.prediction)}
            </h3>

            <p className="mt-3 text-sm font-semibold text-[#247653]">
              {result.confidence}% 
            </p>

            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#d5e5dc]">
              <div
                className="h-full rounded-full bg-[#247653]"
                style={{
                  width: `${Math.min(100, Math.max(0, result.confidence))}%`,
                }}
              />
            </div>
          </div>

          <div>
            <h3 className="mb-3 font-semibold text-[#173f35]">
              Top 3 résultats
            </h3>

            <div className="space-y-3">
              {result.top_results.map((item, index) => (
                <div
                  key={`${item.class}-${index}`}
                  className="rounded-xl border border-[#e3ece7] p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-[#294b40]">
                      {formatClassName(item.class)}
                    </span>

                    <span className="shrink-0 text-sm font-bold text-[#247653]">
                      {item.confidence}%
                    </span>
                  </div>

                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#edf2ef]">
                    <div
                      className="h-full rounded-full bg-[#4b9b70]"
                      style={{
                        width: `${Math.min(100, Math.max(0, item.confidence))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-[#71857f]">
            Les résultats sont des prédictions du modèle IA et doivent être
            confirmés par une observation complémentaire.
          </p>
        </div>
      )}
    </div>
  );
}
