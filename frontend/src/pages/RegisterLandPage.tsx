import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { propertyApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { UserRole } from "../types";
import {
  FilePlus,
  Upload,
  CheckCircle,
  FileText,
  MapPin,
  Building,
  ArrowRight,
  ShieldAlert,
  User,
  IndianRupee,
  Tag,
  Download,
  ExternalLink,
  FileCheck2,
  Trash2,
  RefreshCw,
  Eye,
  AlertCircle,
  Image as ImageIcon,
} from "lucide-react";

export type DocCategory = "RTC_PAHANI" | "SALE_DEED" | "ENCUMBRANCE_CERT" | "VAMSHAVRUKSHA";

interface DocumentSlot {
  category: DocCategory;
  title: string;
  kannadaTitle: string;
  description: string;
  required: boolean;
  templateType: string;
  file: File | null;
  previewUrl: string | null;
}

export const RegisterLandPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [landowners, setLandowners] = useState<any[]>([]);
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>("");

  const [formData, setFormData] = useState({
    propertyTitle: "",
    state: "",
    district: "",
    taluk: "",
    hobli: "",
    village: "",
    surveyNumber: "",
    subdivisionNumber: "",
    area: "",
    areaUnit: "",
    propertyType: "",
    locationDesc: "",
    previousRegistrationRef: "",
    askingPrice: "",
    isListedForSale: true,
  });

  const [docSlots, setDocSlots] = useState<Record<DocCategory, DocumentSlot>>({
    RTC_PAHANI: {
      category: "RTC_PAHANI",
      title: "1. RTC / Pahani (Village Account Form No. 2)",
      kannadaTitle: "ಭೂಮಿ ಪಹಣಿ / ಗ್ರಾಮ ನಮೂನೆ ೨ (ಫಾರಂ ೧೬)",
      description: "Official record of rights showing survey number, hissa, khatedar, mutation register (MR) entry, and crop details.",
      required: true,
      templateType: "rtc-pahani",
      file: null,
      previewUrl: null,
    },
    SALE_DEED: {
      category: "SALE_DEED",
      title: "2. Registered Absolute Sale Deed",
      kannadaTitle: "ನೋಂದಾಯಿತ ಕ್ರಯ ಪತ್ರ / ಖರೀದಿ ಪತ್ರ (ಕಾವೇರಿ ಪುಸ್ತಕ ೧)",
      description: "Title conveyance deed registered in Kaveri Book 1 showing vendor/vendee, consideration, and 4 boundaries.",
      required: true,
      templateType: "sale-deed",
      file: null,
      previewUrl: null,
    },
    ENCUMBRANCE_CERT: {
      category: "ENCUMBRANCE_CERT",
      title: "3. Encumbrance Certificate (EC Form 15 / 16)",
      kannadaTitle: "ಭಾರ ಪ್ರಮಾಣ ಪತ್ರ (ನಮೂನೆ ೧೫ / ೧೬)",
      description: "Kaveri search statement verifying registered transactions (Form 15) or Nil encumbrance (Form 16) over time.",
      required: false,
      templateType: "encumbrance-cert",
      file: null,
      previewUrl: null,
    },
    VAMSHAVRUKSHA: {
      category: "VAMSHAVRUKSHA",
      title: "4. Vamshavruksha / Family Tree",
      kannadaTitle: "ವಂಶವೃಕ್ಷ / ಕುಟುಂಬ ವೃಕ್ಷ (ನಮೂನೆ ೩)",
      description: "Genealogical tree or Nadakacheri Form 3 certificate establishing legal heirs for ancestral/inheritance properties.",
      required: false,
      templateType: "vamshavruksha",
      file: null,
      previewUrl: null,
    },
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<any | null>(null);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    propertyApi
      .getLandowners()
      .then((res) => {
        const list = res.data.landowners || [];
        setLandowners(list);
        if (user && user.role === UserRole.LANDOWNER) {
          setSelectedOwnerId(user.id);
        }
      })
      .catch((err) => {
        console.warn("Could not load landowners list:", err);
      });
  }, [user]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const target = e.target;
    if (target.type === "checkbox") {
      const checkbox = target as HTMLInputElement;
      setFormData({ ...formData, [checkbox.name]: checkbox.checked });
    } else {
      setFormData({ ...formData, [target.name]: target.value });
    }
  };

  const handleSlotFileChange = (category: DocCategory, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      const isImg = selected.type.startsWith("image/");
      const preview = isImg ? URL.createObjectURL(selected) : null;
      setDocSlots((prev) => ({
        ...prev,
        [category]: { ...prev[category], file: selected, previewUrl: preview },
      }));
      setValidationError(null);
      setError(null);
    }
  };

  const handleSlotRemove = (category: DocCategory) => {
    setDocSlots((prev) => {
      if (prev[category].previewUrl) {
        URL.revokeObjectURL(prev[category].previewUrl!);
      }
      return {
        ...prev,
        [category]: { ...prev[category], file: null, previewUrl: null },
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setValidationError(null);
    setResult(null);

    const activeSlots = Object.values(docSlots).filter((s) => s.file !== null);
    if (activeSlots.length === 0) {
      setError("Please upload at least one supporting property document (RTC/Pahani or Registered Sale Deed).");
      return;
    }

    if (!docSlots.RTC_PAHANI.file && !docSlots.SALE_DEED.file) {
      setError("Both RTC/Pahani (Revenue Title) and Registered Sale Deed (Conveyance Deed) are required to complete land registration.");
      return;
    }

    if (!formData.district.trim()) {
      setError("Please enter the district name.");
      return;
    }
    if (!formData.taluk.trim()) {
      setError("Please enter the taluk name.");
      return;
    }
    if (!formData.village.trim()) {
      setError("Please enter the village name.");
      return;
    }
    if (!formData.area.trim()) {
      setError("Please enter the land area.");
      return;
    }
    if (!formData.areaUnit) {
      setError("Please select an area measurement unit (Acres / Guntas / Sq. Ft.).");
      return;
    }
    if (!formData.propertyType) {
      setError("Please select a property classification / land type.");
      return;
    }
    if (user?.role === UserRole.ADMIN && !selectedOwnerId) {
      setError("Please select a land owner account.");
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, String(value));
      });
      if (selectedOwnerId) {
        data.append("ownerId", selectedOwnerId);
      }

      // Append all attached documents with their respective categories
      const categoriesList: string[] = [];
      activeSlots.forEach((slot) => {
        if (slot.file) {
          data.append("documents", slot.file);
          categoriesList.push(slot.category);
        }
      });
      data.append("documentTypes", JSON.stringify(categoriesList));
      data.append("documentType", categoriesList[0] || "SALE_DEED");

      const res = await propertyApi.apply(data);
      setResult(res.data.application);
    } catch (err: any) {
      if (err.response?.data?.validation) {
        setValidationError(err.response.data.validation);
        setError(err.response.data.message);
      } else {
        setError(err.response?.data?.message || "Failed to submit land registration application.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="civic-card p-6 bg-white flex items-center justify-between border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FilePlus className="w-5 h-5 text-sky-600" />
            Land Registration Application Form
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Choose title owner, enter survey details, upload deed to IPFS, and queue for official Registrar validation.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
          Karnataka Standard (Bhoomi Aligned)
        </span>
      </div>

      {result ? (
        <div className="civic-card p-6 border-emerald-200 bg-emerald-50/40 space-y-5 animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-emerald-950">Application Submitted for Registrar Review</h2>
              <p className="text-xs text-emerald-800">
                Application ID: <span className="font-mono font-bold">{result.applicationId}</span>
              </p>
            </div>
          </div>

          {/* OCR Document Validation Summary Banner */}
          {result.documentValidation && (
            <div className="p-4 rounded-xl bg-white border border-emerald-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    Karnataka Document Format Recognition:
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      result.documentValidation.status === "FORMAT_VALIDATED"
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                        : "bg-amber-100 text-amber-800 border border-amber-300"
                    }`}
                  >
                    {result.documentValidation.status === "FORMAT_VALIDATED"
                      ? "Format Validated"
                      : "Manual Verification Required"}
                  </span>
                </div>
                <span className="text-xs font-bold text-slate-700">
                  Structure Match: <span className="text-emerald-600">{result.documentValidation.matchScore}%</span> ({result.documentValidation.confidence} Confidence)
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {result.documentValidation.summary}
              </p>

              {/* Extracted Fields Table */}
              {result.documentValidation.extractedFields && Object.keys(result.documentValidation.extractedFields).length > 0 && (
                <div className="pt-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                    Extracted Document Parameters (Automated OCR):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
                    {Object.entries(result.documentValidation.extractedFields).map(([k, v]) => (
                      <div key={k} className="truncate">
                        <span className="text-slate-500 font-medium">{k}: </span>
                        <span className="font-bold text-slate-800">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[10px] text-slate-400 italic">
                {result.documentValidation.disclaimer}
              </p>
            </div>
          )}

          {/* Complete Attached Documents Set with individual IPFS CIDs & SHA-256 Hashes */}
          {result.documents && result.documents.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Attached Statutory Documents ({result.documents.length}):
              </span>
              <div className="grid grid-cols-1 gap-2">
                {result.documents.map((doc: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-3 bg-white rounded-xl border border-emerald-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800">{doc.documentType}</span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-600 font-medium">{doc.fileName}</span>
                        {doc.isVerified && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            ✓ Format Validated
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5 break-all">
                        SHA-256: {doc.sha256Hash}
                      </div>
                    </div>
                    <a
                      href={`/api/v1/documents/ipfs/${doc.ipfsCID}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 font-semibold text-[11px] flex items-center gap-1 shrink-0"
                    >
                      IPFS CID: {doc.ipfsCID.slice(0, 10)}...{doc.ipfsCID.slice(-6)}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cross-Document Consistency Audit Banner */}
          {result.crossDocumentConsistency && (
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-xs space-y-1.5 shadow-sm">
              <div className="flex items-center gap-2 font-bold text-slate-800">
                <FileCheck2 className="w-4 h-4 text-emerald-600" />
                <span>Cross-Document Consistency Audit:</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    result.crossDocumentConsistency.isConsistent
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {result.crossDocumentConsistency.isConsistent
                    ? "Mutual Consistency Verified"
                    : "Manual Review Required"}
                </span>
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                {result.crossDocumentConsistency.summary}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-white p-4 rounded-xl border border-emerald-200">
            <div>
              <span className="text-slate-500 font-medium">Jurisdiction Key:</span>
              <div className="font-mono font-bold text-slate-900 mt-0.5">{result.jurisdictionKey}</div>
            </div>
            <div>
              <span className="text-slate-500 font-medium">Screening Status:</span>
              <div className="font-semibold text-emerald-700 mt-0.5">{result.duplicateStatus}</div>
            </div>
            <div>
              <span className="text-slate-500 font-medium">Primary Document Hash:</span>
              <div className="font-mono text-[11px] text-slate-700 break-all mt-0.5">{result.documentHash}</div>
            </div>
            <div>
              <span className="text-slate-500 font-medium">Primary IPFS CID:</span>
              <div className="font-mono text-[11px] text-sky-700 break-all mt-0.5">{result.documentCID}</div>
            </div>
          </div>

          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 leading-relaxed">
            <span className="font-bold">Next Step: </span>
            The application has been forwarded to the Government Registrar. Once the registrar validates the deed and approves it, the parcel will be minted on the blockchain and automatically broadcasted to all registered buyers.
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              onClick={() => {
                setResult(null);
                setValidationError(null);
              }}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Submit Another Application
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="px-4 py-2 rounded-lg bg-sky-600 text-xs font-semibold text-white hover:bg-sky-700 flex items-center gap-1.5"
            >
              Back to Dashboard <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="civic-card p-6 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-rose-900">
                <ShieldAlert className="w-5 h-5 shrink-0 text-rose-600" />
                <span>Document Format Validation Alert</span>
              </div>
              <p className="leading-relaxed pl-7">{error}</p>

              {validationError && (
                <div className="ml-7 pt-2 border-t border-rose-200/80 space-y-2 text-[11px]">
                  <div className="flex flex-wrap gap-3">
                    <div>
                      <span className="text-rose-600 font-semibold">Selected Document Type: </span>
                      <span className="font-bold text-slate-800">{validationError.selectedTypeLabel}</span>
                    </div>
                    <div>
                      <span className="text-rose-600 font-semibold">Detected Document Type: </span>
                      <span className="font-bold text-slate-800">{validationError.detectedTypeLabel}</span>
                    </div>
                    <div>
                      <span className="text-rose-600 font-semibold">Match Score: </span>
                      <span className="font-bold text-slate-800">{validationError.matchScore}%</span>
                    </div>
                  </div>

                  {validationError.missingSections && validationError.missingSections.length > 0 && (
                    <div>
                      <span className="text-rose-700 font-bold block mb-1">Expected Standard Sections Missing:</span>
                      <ul className="list-disc list-inside text-rose-700 space-y-0.5">
                        {validationError.missingSections.map((sec: string, i: number) => (
                          <li key={i}>{sec}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <p className="text-[10px] text-slate-500 italic pt-1">
                    Please download the reference sample template below to verify the expected layout and structure.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Section 1: Land Owner Selection */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
              <User className="w-4 h-4 text-sky-600" />
              1. Land Owner (Title Holder) Selection
            </h3>

            <div className="p-4 bg-sky-50/60 rounded-xl border border-sky-100 space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Land Owner (Title Holder) Account
              </label>
              {user?.role === UserRole.ADMIN ? (
                <select
                  value={selectedOwnerId}
                  onChange={(e) => setSelectedOwnerId(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                  required
                >
                  <option value="">Select landowner account</option>
                  {landowners.map((owner) => (
                    <option key={owner.id} value={owner.id}>
                      {owner.fullName} ({owner.email}) — Wallet: {owner.walletAddress ? `${owner.walletAddress.slice(0, 10)}...` : "Registered"}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="text-xs text-slate-800 bg-white p-3 rounded-lg border border-slate-200 flex items-center justify-between shadow-sm">
                  <div>
                    <div className="font-bold text-slate-900">{user?.fullName || "Logged-in Citizen"}</div>
                    <div className="text-[11px] text-slate-500">{user?.email}</div>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                      Wallet: {user?.walletAddress || "Assigned automatically upon registrar approval"}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 text-[10px] font-bold border border-sky-200">
                    Verified Landowner
                  </span>
                </div>
              )}
              <p className="text-[11px] text-slate-500">
                The land parcel will be registered under this owner's identity. Upon registrar verification, this owner's wallet address will hold the title on the blockchain.
              </p>
            </div>
          </div>

          {/* Section 2: Parcel Identification */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-sky-600" />
              2. Parcel Identification & Location Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Property Title / Estate Name *
                </label>
                <input
                  type="text"
                  name="propertyTitle"
                  required
                  value={formData.propertyTitle}
                  onChange={handleChange}
                  placeholder="Enter property title (e.g., Greenfield Farm Estate)"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">State / Province</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="Enter state / province (e.g., Karnataka)"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">District *</label>
                <input
                  type="text"
                  name="district"
                  required
                  value={formData.district}
                  onChange={handleChange}
                  placeholder="Enter district (e.g., Tumakuru)"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Taluk / Subdistrict *</label>
                <input
                  type="text"
                  name="taluk"
                  required
                  value={formData.taluk}
                  onChange={handleChange}
                  placeholder="Enter taluk name (e.g., Bengaluru South)"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Hobli (Revenue Circle) *</label>
                <input
                  type="text"
                  name="hobli"
                  required
                  value={formData.hobli}
                  onChange={handleChange}
                  placeholder="Enter hobli name (e.g., Begur)"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Village / Town *</label>
                <input
                  type="text"
                  name="village"
                  required
                  value={formData.village}
                  onChange={handleChange}
                  placeholder="Enter village name (e.g., Hongasandra)"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Survey & Measurement */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
              <Building className="w-4 h-4 text-emerald-600" />
              3. Survey & Extent Specification
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Survey Number *</label>
                <input
                  type="text"
                  name="surveyNumber"
                  required
                  value={formData.surveyNumber}
                  onChange={handleChange}
                  placeholder="Enter survey number (e.g., 104)"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subdivision Number</label>
                <input
                  type="text"
                  name="subdivisionNumber"
                  value={formData.subdivisionNumber}
                  onChange={handleChange}
                  placeholder="Enter subdivision (e.g., 01)"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Area / Extent *</label>
                <input
                  type="number"
                  step="0.01"
                  name="area"
                  required
                  value={formData.area}
                  onChange={handleChange}
                  placeholder="Enter land area (e.g., 2.5)"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Measurement Unit *</label>
                <select
                  name="areaUnit"
                  required
                  value={formData.areaUnit}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white font-medium text-slate-800"
                >
                  <option value="">Select unit (Acres / Guntas / Sq. Ft.)</option>
                  <option value="Acres">Acres</option>
                  <option value="Guntas">Guntas</option>
                  <option value="SqFt">Sq. Feet</option>
                  <option value="Hectares">Hectares</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Property Classification / Land Type *</label>
                <select
                  name="propertyType"
                  required
                  value={formData.propertyType}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white font-medium text-slate-800"
                >
                  <option value="">Select land type</option>
                  <option value="Agricultural">Agricultural Land</option>
                  <option value="Residential">Residential Plot / Villa</option>
                  <option value="Commercial">Commercial / Retail Zone</option>
                  <option value="Industrial">Industrial Zone</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Previous Registration Ref (Optional)</label>
                <input
                  type="text"
                  name="previousRegistrationRef"
                  value={formData.previousRegistrationRef}
                  onChange={handleChange}
                  placeholder="Enter previous registration reference (e.g., VOL-2020-BK1-102)"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location & Boundary Description *</label>
                <textarea
                  name="locationDesc"
                  required
                  rows={2}
                  value={formData.locationDesc}
                  onChange={handleChange}
                  placeholder="Enter location & boundary description (e.g., Surrounding boundary references: North, South, East, West)..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Valuation & Market Listing */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-amber-600" />
              4. Valuation & Sale Listing
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-amber-50/40 rounded-xl border border-amber-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Asking / Consideration Price (₹ INR) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 font-bold text-xs">₹</span>
                  <input
                    type="number"
                    name="askingPrice"
                    required
                    value={formData.askingPrice}
                    onChange={handleChange}
                    placeholder="Enter asking price (e.g., 4500000)"
                    className="w-full pl-7 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono font-bold text-slate-800 bg-white"
                  />
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Buyers will see this price in search results and submit competing purchase offers.
                </span>
              </div>

              <div className="flex flex-col justify-center">
                <label className="flex items-center gap-2.5 cursor-pointer mt-2">
                  <input
                    type="checkbox"
                    name="isListedForSale"
                    checked={formData.isListedForSale}
                    onChange={handleChange}
                    className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500 border-slate-300"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    List Immediately Available for Purchase
                  </span>
                </label>
                <p className="text-[10px] text-slate-500 mt-1 ml-6 leading-relaxed">
                  When enabled, all registered buyers will automatically receive an in-app notification when the Registrar approves this property.
                </p>
              </div>
            </div>
          </div>

          {/* Section 5: Multiple Land Documents Upload & Recognition */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-purple-600" />
                5. Statutory Land Documents (RTC, Sale Deed, EC & Family Tree)
              </h3>
              {(() => {
                const uploadedCount = Object.values(docSlots).filter((s) => s.file !== null).length;
                return (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">
                      Upload Progress: <strong className="text-purple-700">{uploadedCount}/4 Attached</strong>
                    </span>
                    <div className="w-20 bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-purple-600 h-full transition-all duration-300"
                        style={{ width: `${(uploadedCount / 4) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })()}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Upload your genuine Karnataka land documents. Both <strong>RTC / Pahani</strong> and{" "}
              <strong>Registered Sale Deed</strong> are core statutory requirements. Support for PDF, JPG, and PNG files up to 10MB.
            </p>

            {/* 4 Dedicated Document Upload Slots */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(docSlots) as DocCategory[]).map((cat) => {
                const slot = docSlots[cat];
                const fileInputId = `slot-file-${cat}`;
                return (
                  <div
                    key={cat}
                    className={`rounded-xl border p-4 transition-all ${
                      slot.file
                        ? "bg-emerald-50/40 border-emerald-300 shadow-sm"
                        : slot.required
                        ? "bg-white border-slate-300 hover:border-purple-300"
                        : "bg-slate-50/70 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {/* Slot Header */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-slate-900">{slot.title}</h4>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                              slot.required
                                ? "bg-rose-100 text-rose-700 border border-rose-200"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {slot.required ? "Required" : "Recommended"}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 font-medium block">
                          {slot.kannadaTitle}
                        </span>
                      </div>
                      <a
                        href={`/api/v1/properties/templates/${slot.templateType}?surveyNumber=${encodeURIComponent(
                          formData.surveyNumber || "42/1A"
                        )}&village=${encodeURIComponent(formData.village || "Tumakuru")}`}
                        download
                        title="Download official sample reference template"
                        className="text-indigo-600 hover:text-indigo-800 text-[11px] font-semibold flex items-center gap-1 shrink-0 p-1 rounded hover:bg-indigo-50"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Specimen</span>
                      </a>
                    </div>

                    <p className="text-[11px] text-slate-600 mb-3 leading-snug">
                      {slot.description}
                    </p>

                    {/* Uploaded File State vs Empty Dropzone */}
                    {slot.file ? (
                      <div className="p-3 bg-white rounded-lg border border-emerald-200 flex items-center justify-between gap-3 shadow-sm">
                        <div className="flex items-center gap-2.5 truncate">
                          {slot.previewUrl ? (
                            <img
                              src={slot.previewUrl}
                              alt="Document preview"
                              className="w-10 h-10 object-cover rounded border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5" />
                            </div>
                          )}
                          <div className="truncate">
                            <div className="text-xs font-bold text-slate-800 truncate" title={slot.file.name}>
                              {slot.file.name}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {(slot.file.size / 1024).toFixed(1)} KB • {slot.file.type.split("/")[1]?.toUpperCase() || "FILE"}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {/* Hidden file input for Replace */}
                          <input
                            type="file"
                            id={fileInputId}
                            accept=".pdf,.png,.jpg,.jpeg"
                            onChange={(e) => handleSlotFileChange(cat, e)}
                            className="hidden"
                          />
                          <label
                            htmlFor={fileInputId}
                            className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                            title="Replace attached document"
                          >
                            <RefreshCw className="w-3 h-3" />
                            Replace
                          </label>
                          <button
                            type="button"
                            onClick={() => handleSlotRemove(cat)}
                            className="p-1 rounded text-rose-500 hover:bg-rose-50 transition-colors"
                            title="Remove attached document"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="border border-dashed border-slate-300 rounded-lg p-3 text-center hover:border-purple-500 transition-colors bg-white">
                        <input
                          type="file"
                          id={fileInputId}
                          accept=".pdf,.png,.jpg,.jpeg"
                          onChange={(e) => handleSlotFileChange(cat, e)}
                          className="hidden"
                        />
                        <label htmlFor={fileInputId} className="cursor-pointer block space-y-1">
                          <Upload className="w-5 h-5 text-purple-600 mx-auto" />
                          <span className="text-xs font-semibold text-purple-700 hover:underline block">
                            Click to upload {slot.category === "RTC_PAHANI" ? "Pahani" : slot.category === "SALE_DEED" ? "Sale Deed" : slot.category === "ENCUMBRANCE_CERT" ? "EC" : "Family Tree"}
                          </span>
                          <span className="text-[10px] text-slate-400 block">
                            Supports PDF, JPG, PNG (Max 10MB)
                          </span>
                        </label>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="text-xs text-slate-500">
              Each document will be cryptographically hashed (SHA-256), pinned to IPFS, and cross-consistency validated.
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-md shadow-sky-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? "Screening & Uploading Document Set to IPFS..." : "Submit Registration with Documents"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
