import React, { useState } from "react";
import {
  Upload,
  FileText,
  CheckCircle,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
  Download,
  Check,
  X,
  AlertTriangle,
  Info,
} from "lucide-react";

export const UploadDocumentsPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<"SALE_DEED" | "RTC_PAHANI" | "VAMSHAVRUKSHA" | "ENCUMBRANCE_CERT">("SALE_DEED");
  const [propertyId, setPropertyId] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [validationError, setValidationError] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setValidationError(null);
      setError(null);
    }
  };

  const getTemplateUrl = (type: string) => {
    switch (type) {
      case "RTC_PAHANI":
        return "/api/v1/properties/templates/rtc-pahani";
      case "VAMSHAVRUKSHA":
        return "/api/v1/properties/templates/vamshavruksha";
      case "ENCUMBRANCE_CERT":
        return "/api/v1/properties/templates/encumbrance-cert";
      case "SALE_DEED":
      default:
        return "/api/v1/properties/templates/sale-deed";
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a document file to upload.");
      return;
    }

    setLoading(true);
    setError(null);
    setValidationError(null);
    setUploadResult(null);

    try {
      const formData = new FormData();
      formData.append("document", file);
      formData.append("documentType", documentType);
      if (propertyId) formData.append("propertyId", propertyId);

      const token = localStorage.getItem("land_registry_token");
      const res = await fetch("/api/v1/properties/validate-document", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.validation) {
          setValidationError(data.validation);
          setError(data.validation.rejectionReason || data.validation.summary || "Document format validation failed.");
        } else {
          setError(data.message || "Document format recognition failed.");
        }
        return;
      }

      // Format Validated or Manual Verification Required
      setUploadResult({
        fileName: file.name,
        fileSize: file.size,
        validation: data.validation,
        simulatedHash: "SHA256-" + Math.random().toString(36).slice(2, 10).toUpperCase() + "..." + Math.random().toString(36).slice(2, 8).toUpperCase(),
        simulatedCID: "QmLandDoc" + Math.random().toString(36).slice(2, 12),
      });
    } catch (err: any) {
      setError(err.message || "Failed to process document validation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="civic-card p-6 bg-white border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Upload className="w-5 h-5 text-sky-600" />
              Karnataka Land Document Format Recognition & Validation
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Automated OCR structural screening for Sale Deeds, Bhoomi RTCs, Vamshavruksha family trees, and Encumbrance Certificates.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
            OCR Inspection Engine Active
          </span>
        </div>
      </div>

      {/* Reference Template Quick Download Bar */}
      <div className="civic-card p-5 bg-gradient-to-r from-slate-50 to-indigo-50/50 border border-indigo-100 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-indigo-600" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Download Karnataka Reference Templates (Academic Evaluation)
            </h2>
          </div>
          <span className="text-[10px] text-slate-400 italic">
            Clearly labeled reference models
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-1">
          <a
            href={getTemplateUrl("SALE_DEED")}
            download="Karnataka_Sample_Sale_Deed_Template.pdf"
            className="p-2.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-sm text-xs font-semibold text-slate-800 flex items-center justify-between transition-all"
          >
            <span className="truncate">1. Sale Deed (Form 1)</span>
            <Download className="w-3.5 h-3.5 text-indigo-600 shrink-0 ml-1" />
          </a>
          <a
            href={getTemplateUrl("RTC_PAHANI")}
            download="Karnataka_Sample_RTC_Pahani_Form16_Template.pdf"
            className="p-2.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-sm text-xs font-semibold text-slate-800 flex items-center justify-between transition-all"
          >
            <span className="truncate">2. RTC / Pahani (Form 16)</span>
            <Download className="w-3.5 h-3.5 text-indigo-600 shrink-0 ml-1" />
          </a>
          <a
            href={getTemplateUrl("VAMSHAVRUKSHA")}
            download="Karnataka_Sample_Vamshavruksha_Family_Tree_Template.pdf"
            className="p-2.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-sm text-xs font-semibold text-slate-800 flex items-center justify-between transition-all"
          >
            <span className="truncate">3. Vamshavruksha (Form 3)</span>
            <Download className="w-3.5 h-3.5 text-indigo-600 shrink-0 ml-1" />
          </a>
          <a
            href={getTemplateUrl("ENCUMBRANCE_CERT")}
            download="Karnataka_Sample_Encumbrance_Certificate_Form15_Template.pdf"
            className="p-2.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-sm text-xs font-semibold text-slate-800 flex items-center justify-between transition-all"
          >
            <span className="truncate">4. Encumbrance (EC)</span>
            <Download className="w-3.5 h-3.5 text-indigo-600 shrink-0 ml-1" />
          </a>
        </div>
      </div>

      <div className="civic-card p-6 space-y-6">
        {/* Error / Rejection Card */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-3 animate-in fade-in">
            <div className="flex items-center gap-2 font-bold text-rose-900">
              <ShieldAlert className="w-5 h-5 shrink-0 text-rose-600" />
              <span>Document Format Recognition Rejection</span>
            </div>
            <p className="leading-relaxed pl-7">{error}</p>

            {validationError && (
              <div className="ml-7 pt-2 border-t border-rose-200 space-y-2 text-[11px]">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-white/70 p-2.5 rounded-lg border border-rose-200">
                  <div>
                    <span className="text-slate-500 block">Selected Classification:</span>
                    <span className="font-bold text-slate-800">{validationError.selectedTypeLabel}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Detected Structural Type:</span>
                    <span className="font-bold text-rose-700">{validationError.detectedTypeLabel}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Structural Match Score:</span>
                    <span className="font-bold text-slate-800">{validationError.matchScore}%</span>
                  </div>
                </div>

                {validationError.missingSections && validationError.missingSections.length > 0 && (
                  <div className="pt-1">
                    <span className="font-bold text-rose-900 block mb-1">Missing Expected Sections:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {validationError.missingSections.map((sec: string, i: number) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-medium">
                          {sec}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Successful Validation Result */}
        {uploadResult ? (
          <div className="space-y-5 animate-in fade-in">
            <div className="p-5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-emerald-950">
                        {uploadResult.validation.status === "FORMAT_VALIDATED"
                          ? "Document Format Validated Successfully"
                          : "Manual Verification Required"}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          uploadResult.validation.status === "FORMAT_VALIDATED"
                            ? "bg-emerald-600 text-white"
                            : "bg-amber-500 text-white"
                        }`}
                      >
                        {uploadResult.validation.status === "FORMAT_VALIDATED"
                          ? "Format Validated"
                          : "Manual Review Required"}
                      </span>
                    </div>
                    <p className="text-xs text-emerald-800 mt-0.5">
                      {uploadResult.fileName} ({(uploadResult.fileSize / 1024).toFixed(1)} KB) • Match Score:{" "}
                      <span className="font-bold">{uploadResult.validation.matchScore}%</span> ({uploadResult.validation.confidence} Confidence)
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setUploadResult(null);
                    setFile(null);
                    setValidationError(null);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-emerald-300 bg-white text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                >
                  Inspect Another Document
                </button>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-lg border border-emerald-200">
                {uploadResult.validation.summary}
              </p>

              {/* Sections Checklist */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                  Expected vs Found Sections:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {uploadResult.validation.expectedSections.map((secName: string, i: number) => {
                    const isFound = uploadResult.validation.foundSections.includes(secName);
                    return (
                      <div
                        key={i}
                        className={`p-2 rounded-lg border flex items-center justify-between ${
                          isFound
                            ? "bg-white border-emerald-200 text-slate-800"
                            : "bg-amber-50 border-amber-200 text-amber-800"
                        }`}
                      >
                        <span className="font-medium truncate">{secName}</span>
                        {isFound ? (
                          <span className="flex items-center gap-1 text-emerald-700 font-bold text-[11px] shrink-0">
                            <Check className="w-3.5 h-3.5" /> Matched
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-amber-700 font-bold text-[11px] shrink-0">
                            <AlertTriangle className="w-3.5 h-3.5" /> Missing
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Extracted Fields */}
              {uploadResult.validation.extractedFields && Object.keys(uploadResult.validation.extractedFields).length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                    Extracted Land Titling Parameters (OCR):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-white p-4 rounded-xl border border-emerald-200">
                    {Object.entries(uploadResult.validation.extractedFields).map(([k, v]) => (
                      <div key={k} className="p-2 bg-slate-50 rounded border border-slate-100">
                        <span className="text-[11px] text-slate-400 font-medium block">{k}</span>
                        <span className="font-bold text-slate-800 mt-0.5 block">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Disclaimer */}
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-900 leading-relaxed">
                <span className="font-bold">Preliminary Screening Notice: </span>
                {uploadResult.validation.disclaimer}
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpload} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Target Land Document Type *
                </label>
                <select
                  value={documentType}
                  onChange={(e) => {
                    setDocumentType(e.target.value as any);
                    setError(null);
                    setValidationError(null);
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white font-medium text-slate-800"
                >
                  <option value="SALE_DEED">1. Absolute Sale Deed / Land Deed (Khareedi Patra)</option>
                  <option value="RTC_PAHANI">2. RTC / Pahani (Bhoomi Form 16 / Record of Rights)</option>
                  <option value="VAMSHAVRUKSHA">3. Vamshavruksha (Family Tree / Form 3 Certificate)</option>
                  <option value="ENCUMBRANCE_CERT">4. Encumbrance Certificate (EC / Form 15-16)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Associated Survey / Property ID (Optional)
                </label>
                <input
                  type="text"
                  value={propertyId}
                  onChange={(e) => setPropertyId(e.target.value)}
                  placeholder="e.g. 42/1A or PROP-KA-BLR-2026-1001"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-sky-500 transition-colors bg-slate-50/50">
              <input
                type="file"
                id="doc-upload"
                accept=".pdf,.png,.jpg,.jpeg,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="doc-upload" className="cursor-pointer space-y-2 block">
                <div className="w-12 h-12 rounded-full bg-sky-100 text-sky-600 mx-auto flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                {file ? (
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{file.name}</div>
                    <div className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB • Ready for OCR Structure Analysis</div>
                  </div>
                ) : (
                  <div>
                    <span className="text-sm font-semibold text-sky-600 hover:underline">Choose file to inspect</span>
                    <span className="text-xs text-slate-500 block mt-0.5">PDF or Land Document File (Max 10MB)</span>
                  </div>
                )}
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-md shadow-sky-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? "Analyzing Document Structure & OCR..." : "Validate Document Format & Structure"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
