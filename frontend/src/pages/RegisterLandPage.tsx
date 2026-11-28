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
} from "lucide-react";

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

  const [documentType, setDocumentType] = useState<"SALE_DEED" | "RTC_PAHANI" | "VAMSHAVRUKSHA" | "ENCUMBRANCE_CERT">("SALE_DEED");
  const [file, setFile] = useState<File | null>(null);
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setValidationError(null);
    setResult(null);

    if (!file) {
      setError("Please upload the official Karnataka land document (PDF).");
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
      data.append("documentType", documentType);
      data.append("document", file);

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
              <span className="text-slate-500 font-medium">Document SHA-256 Hash:</span>
              <div className="font-mono text-[11px] text-slate-700 break-all mt-0.5">{result.documentHash}</div>
            </div>
            <div>
              <span className="text-slate-500 font-medium">IPFS Content Identifier (CID):</span>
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
                  placeholder="Enter taluk name"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Village / Hobli *</label>
                <input
                  type="text"
                  name="village"
                  required
                  value={formData.village}
                  onChange={handleChange}
                  placeholder="Enter village name (e.g., Tumakuru)"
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

          {/* Section 5: Document Upload & Format Recognition */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-purple-600" />
              5. Karnataka Revenue Document Selection & IPFS Upload
            </h3>

            {/* Document Type Selector */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Select Document Type to Upload *
                </label>
                <select
                  value={documentType}
                  onChange={(e) => {
                    setDocumentType(e.target.value as any);
                    setValidationError(null);
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white font-medium text-slate-800"
                >
                  <option value="SALE_DEED">
                    1. Absolute Sale Deed / Land Deed (Khareedi Patra)
                  </option>
                  <option value="RTC_PAHANI">
                    2. RTC / Pahani (Bhoomi Form 16 / Record of Rights)
                  </option>
                  <option value="VAMSHAVRUKSHA">
                    3. Vamshavruksha (Family Tree / Form 3 Genealogical Certificate)
                  </option>
                  <option value="ENCUMBRANCE_CERT">
                    4. Encumbrance Certificate (EC / Form 15-16 Search Statement)
                  </option>
                </select>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Automated OCR analyzes headings, required sections, and field names against official Karnataka formats.
                </span>
              </div>

              {/* Reference Template Download Banner */}
              <div className="p-3 bg-indigo-50/80 rounded-lg border border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider">
                      Reference Template
                    </span>
                    <span className="text-xs font-bold text-indigo-950">
                      {documentType === "SALE_DEED" && "Sample Absolute Sale Deed (Khareedi Patra)"}
                      {documentType === "RTC_PAHANI" && "Sample Bhoomi RTC / Pahani (Form 16)"}
                      {documentType === "VAMSHAVRUKSHA" && "Sample Vamshavruksha Family Tree (Form 3)"}
                      {documentType === "ENCUMBRANCE_CERT" && "Sample Encumbrance Certificate (Form 15/16)"}
                    </span>
                  </div>
                  <p className="text-[11px] text-indigo-800">
                    Use our sample reference template to test format validation and ensure your document matches required sections.
                  </p>
                </div>

                <a
                  href={`/api/v1/properties/templates/${
                    documentType === "RTC_PAHANI"
                      ? "rtc-pahani"
                      : documentType === "VAMSHAVRUKSHA"
                      ? "vamshavruksha"
                      : documentType === "ENCUMBRANCE_CERT"
                      ? "encumbrance-cert"
                      : "sale-deed"
                  }?surveyNumber=${encodeURIComponent(formData.surveyNumber || "42/1A")}&village=${encodeURIComponent(formData.village || "Tumakuru")}`}
                  download
                  className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm shadow-indigo-600/30 shrink-0 transition-all"
                >
                  <Download className="w-4 h-4" />
                  Download Sample Template (PDF)
                </a>
              </div>

              <p className="text-[10px] text-slate-400 italic">
                * Note: Reference templates are academic demonstration models with watermark comparison headers, not statutory revenue certificates.
              </p>
            </div>

            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-sky-500 transition-colors bg-slate-50/50">
              <input
                type="file"
                id="file-upload"
                accept=".pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="file-upload" className="cursor-pointer space-y-2 block">
                <div className="w-12 h-12 rounded-full bg-sky-100 text-sky-600 mx-auto flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                {file ? (
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{file.name}</div>
                    <div className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB • Ready for OCR Recognition & IPFS Hashing</div>
                  </div>
                ) : (
                  <div>
                    <span className="text-sm font-semibold text-sky-600 hover:underline">
                      Click to upload {documentType === "SALE_DEED" ? "Land Deed" : documentType === "RTC_PAHANI" ? "RTC / Pahani" : documentType === "VAMSHAVRUKSHA" ? "Vamshavruksha" : "Encumbrance Certificate"} (PDF)
                    </span>
                    <span className="text-xs text-slate-500 block mt-0.5">PDF Format Only (Max 10MB)</span>
                  </div>
                )}
              </label>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="text-xs text-slate-500">
              Application will be cryptographically hashed (SHA-256) and queued for registrar verification.
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-md shadow-sky-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? "Screening & Uploading to IPFS..." : "Submit Registration Application"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
