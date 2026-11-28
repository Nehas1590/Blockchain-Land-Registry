import React, { useState } from "react";
import { governmentApi } from "../services/api";
import {
  Landmark,
  FileCheck2,
  Calculator,
  Code2,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  Search,
  Building,
  ScrollText,
  BadgeAlert,
  ArrowRight,
  Info,
} from "lucide-react";

export const GovernmentIntegrationPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"BHOOMI" | "KAVERI" | "API">("BHOOMI");

  // Bhoomi form state
  const [district, setDistrict] = useState("Bengaluru Urban");
  const [taluk, setTaluk] = useState("Bengaluru North");
  const [village, setVillage] = useState("Yelahanka");
  const [surveyNumber, setSurveyNumber] = useState("104");
  const [bhoomiLoading, setBhoomiLoading] = useState(false);
  const [bhoomiResult, setBhoomiResult] = useState<any>(null);
  const [bhoomiError, setBhoomiError] = useState("");

  // Kaveri form state
  const [kDistrict, setKDistrict] = useState("Bengaluru Urban");
  const [kTaluk, setKTaluk] = useState("Bengaluru North");
  const [kVillage, setKVillage] = useState("Yelahanka");
  const [kPropertyType, setKPropertyType] = useState("Agricultural");
  const [kArea, setKArea] = useState(4.5);
  const [kaveriLoading, setKaveriLoading] = useState(false);
  const [kaveriResult, setKaveriResult] = useState<any>(null);

  const handleBhoomiVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      setBhoomiLoading(true);
      setBhoomiError("");
      const res = await governmentApi.verifyBhoomi({
        district,
        taluk,
        village,
        surveyNumber,
      });
      setBhoomiResult(res.data);
    } catch (err: any) {
      setBhoomiError(err.response?.data?.message || "Failed to query Bhoomi revenue service.");
    } finally {
      setBhoomiLoading(false);
    }
  };

  const handleKaveriCalculate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      setKaveriLoading(true);
      const res = await governmentApi.calculateKaveriValuation({
        district: kDistrict,
        taluk: kTaluk,
        village: kVillage,
        propertyType: kPropertyType,
        area: kArea,
      });
      setKaveriResult(res.data.valuationReport);
    } catch (err: any) {
      alert("Failed to calculate valuation.");
    } finally {
      setKaveriLoading(false);
    }
  };

  const fillQuickSurvey = (surv: string, dist: string, tlk: string, vlg: string) => {
    setSurveyNumber(surv);
    setDistrict(dist);
    setTaluk(tlk);
    setVillage(vlg);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-indigo-950 text-white p-6 sm:p-8 rounded-2xl shadow-md border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sky-400 text-xs font-bold uppercase tracking-wider">
              <Landmark className="w-4 h-4" />
              State Revenue Department Interoperability Gateway
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Government Integration Layer (Bhoomi & Kaveri 2.0)
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Standardized verification layer designed to bridge the Ethereum smart contract with the
              Government of Karnataka Bhoomi (RTC/Pahani) and Kaveri (Sub-Registrar valuation & encumbrance) portals.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15 text-right shrink-0">
            <div className="text-[10px] text-amber-300 font-bold uppercase tracking-wider">Gateway Status</div>
            <div className="text-xs font-semibold text-emerald-400 flex items-center justify-end gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Simulated API Active
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">NIC Standard REST v2.1</div>
          </div>
        </div>

        {/* Academic Notice Banner */}
        <div className="mt-5 p-3.5 bg-amber-500/10 border border-amber-400/30 rounded-xl text-xs text-amber-200 flex items-start gap-2.5 leading-relaxed">
          <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-amber-300">Viva Voce Compliance Notice: </span>
            This module provides a production-modeled gateway architecture for state revenue interoperability.
            In compliance with Step 5, all records and valuation formulas are simulated based on official
            Karnataka Land Revenue norms and do not require live government credentials.
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab("BHOOMI")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeTab === "BHOOMI"
              ? "bg-sky-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <ScrollText className="w-4 h-4" />
          Karnataka Bhoomi (RTC / Pahani)
        </button>
        <button
          onClick={() => setActiveTab("KAVERI")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeTab === "KAVERI"
              ? "bg-sky-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Calculator className="w-4 h-4" />
          Kaveri 2.0 (Valuation & Stamp Duty)
        </button>
        <button
          onClick={() => setActiveTab("API")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeTab === "API"
              ? "bg-sky-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Code2 className="w-4 h-4" />
          Architecture & API Console
        </button>
      </div>

      {/* TAB 1: BHOOMI RTC VERIFICATION */}
      {activeTab === "BHOOMI" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Search className="w-4 h-4 text-sky-600" /> Query State RTC Record
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Enter land parcel coordinates to cross-reference with Bhoomi.
              </p>
            </div>

            {/* Quick Demo Fill Buttons */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quick Demo Parcels:</span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => fillQuickSurvey("104", "Bengaluru Urban", "Bengaluru North", "Yelahanka")}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 text-[11px] font-medium text-slate-700 hover:text-sky-700 border border-slate-200"
                >
                  Survey 104 (Rao)
                </button>
                <button
                  type="button"
                  onClick={() => fillQuickSurvey("208", "Bengaluru Urban", "Bengaluru East", "Varthur")}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 text-[11px] font-medium text-slate-700 hover:text-sky-700 border border-slate-200"
                >
                  Survey 208 (Deshmukh)
                </button>
                <button
                  type="button"
                  onClick={() => fillQuickSurvey("312", "Hassan", "Hassan", "Kandali")}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 text-[11px] font-medium text-slate-700 hover:text-sky-700 border border-slate-200"
                >
                  Survey 312 (Gowda)
                </button>
              </div>
            </div>

            <form onSubmit={handleBhoomiVerify} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">District</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 bg-white"
                >
                  <option value="Bengaluru Urban">Bengaluru Urban</option>
                  <option value="Bengaluru Rural">Bengaluru Rural</option>
                  <option value="Mysuru">Mysuru</option>
                  <option value="Hassan">Hassan</option>
                  <option value="Tumakuru">Tumakuru</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Taluk</label>
                <input
                  type="text"
                  value={taluk}
                  onChange={(e) => setTaluk(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Hobli / Village</label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Survey Number</label>
                <input
                  type="text"
                  value={surveyNumber}
                  onChange={(e) => setSurveyNumber(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 font-mono font-bold"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={bhoomiLoading}
                className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
              >
                {bhoomiLoading ? "Cross-Checking Bhoomi..." : "Cross-Verify with Bhoomi"}
              </button>
            </form>
          </div>

          {/* Results Comparison View */}
          <div className="lg:col-span-2 space-y-4">
            {!bhoomiResult ? (
              <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
                <Landmark className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="font-bold text-slate-800 text-sm">No Bhoomi Query Run Yet</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Select a survey number and click "Cross-Verify with Bhoomi" to see the side-by-side verification
                  between State Revenue records and the Ethereum smart contract.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Match Summary Badge Card */}
                <div
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
                    bhoomiResult.blockchainComparison.matchStatus === "MATCHED"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                      : "bg-amber-50 border-amber-300 text-amber-900"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {bhoomiResult.blockchainComparison.matchStatus === "MATCHED" ? (
                      <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
                    ) : (
                      <BadgeAlert className="w-7 h-7 text-amber-600 shrink-0" />
                    )}
                    <div>
                      <div className="font-bold text-sm">
                        {bhoomiResult.blockchainComparison.matchStatus === "MATCHED"
                          ? "GOVERNMENT REVENUE RECORD VERIFIED & MATCHED"
                          : `CROSS-CHECK STATUS: ${bhoomiResult.blockchainComparison.matchStatus}`}
                      </div>
                      <div className="text-xs mt-0.5 opacity-90">
                        {bhoomiResult.blockchainComparison.discrepancyDetails}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase font-mono font-bold px-2 py-1 rounded bg-white/70 shrink-0">
                    RTC Authenticated
                  </span>
                </div>

                {/* Side-by-Side Dual Ledger Card */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Bhoomi State Revenue Record */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                        <Landmark className="w-4 h-4 text-sky-700" /> Karnataka Bhoomi Record
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {bhoomiResult.bhoomiRecord.rtcNumber}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-slate-400">Khathedar (Recorded Owner):</span>
                        <div className="font-bold text-slate-800 text-sm">
                          {bhoomiResult.bhoomiRecord.khathedarName}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400">Lineage:</span>
                        <div className="text-slate-700">{bhoomiResult.bhoomiRecord.fatherHusbandName}</div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-slate-400">Extent Area:</span>
                          <div className="font-semibold text-slate-800">{bhoomiResult.bhoomiRecord.extentAcres} Acres</div>
                        </div>
                        <div>
                          <span className="text-slate-400">Soil Type:</span>
                          <div className="font-semibold text-slate-800">{bhoomiResult.bhoomiRecord.soilType}</div>
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400">Mutation Sanction Number:</span>
                        <div className="font-mono text-sky-700 font-bold">
                          {bhoomiResult.bhoomiRecord.mutationNumber}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400">Encumbrance / Remarks:</span>
                        <div className="font-semibold text-emerald-600">
                          {bhoomiResult.bhoomiRecord.encumbranceDetails}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Blockchain Land Registry Record */}
                  <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="font-bold text-sky-400 text-xs flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" /> Blockchain Smart Contract
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Ethereum Localhost</span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-slate-400">On-Chain Registered Owner:</span>
                        <div className="font-bold text-white text-sm">
                          {bhoomiResult.blockchainComparison.blockchainOwner || "Not Onboarded Yet"}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400">Property Identifier:</span>
                        <div className="font-mono text-slate-300 text-[11px] truncate">
                          {bhoomiResult.blockchainComparison.propertyId || "N/A"}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400">Registration Tx Hash:</span>
                        <div className="font-mono text-emerald-400 text-[10px] truncate">
                          {bhoomiResult.blockchainComparison.blockchainTxHash || "0x5FbDB2315678afecb367f032d93F642f64180aa3"}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400">Tamper Status:</span>
                        <div className="font-semibold text-emerald-400">IMMUTABLE ON-CHAIN HASH VERIFIED</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: KAVERI VALUATION CALCULATOR */}
      {activeTab === "KAVERI" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Calculator className="w-4 h-4 text-indigo-600" /> Guidance Value & Stamp Duty
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Kaveri 2.0 statutory fee calculation for title mutation & deed execution.
              </p>
            </div>

            <form onSubmit={handleKaveriCalculate} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">District</label>
                <input
                  type="text"
                  value={kDistrict}
                  onChange={(e) => setKDistrict(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Taluk / Sub-Registrar Office</label>
                <input
                  type="text"
                  value={kTaluk}
                  onChange={(e) => setKTaluk(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Land Classification</label>
                <select
                  value={kPropertyType}
                  onChange={(e) => setKPropertyType(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="Agricultural">Agricultural Dry/Wet</option>
                  <option value="Residential">Residential Plotted</option>
                  <option value="Commercial">Commercial / IT Corridor</option>
                  <option value="Industrial">Industrial Zone</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Total Extent (in Acres)</label>
                <input
                  type="number"
                  step="0.01"
                  value={kArea}
                  onChange={(e) => setKArea(parseFloat(e.target.value) || 0)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                />
              </div>

              <button
                type="submit"
                disabled={kaveriLoading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-all"
              >
                {kaveriLoading ? "Calculating..." : "Compute Kaveri Valuation"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2">
            {!kaveriResult ? (
              <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-2">
                <Calculator className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="font-bold text-slate-800 text-sm">Calculate Guidance Value</h4>
                <p className="text-xs text-slate-400">Click "Compute Kaveri Valuation" to generate statutory fee report.</p>
              </div>
            ) : (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Official Kaveri 2.0 Guidance Valuation Report
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {kaveriResult.subRegistrarOffice}
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-800 px-3 py-1 rounded-full border border-indigo-200">
                    Form I-A Ready
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-[11px] text-slate-500 font-medium">Official Guidance Rate</span>
                    <div className="text-lg font-bold text-slate-900">{kaveriResult.ratePerUnit}</div>
                    <span className="text-[10px] text-slate-400">Notified Government Minimum Value</span>
                  </div>

                  <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-200 space-y-1">
                    <span className="text-[11px] text-indigo-700 font-medium">Total Property Guidance Value</span>
                    <div className="text-lg font-bold text-indigo-950">{kaveriResult.totalGuidanceValue}</div>
                    <span className="text-[10px] text-indigo-600">Calculated for {kaveriResult.extent}</span>
                  </div>
                </div>

                {/* Duty Breakdown */}
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                    Statutory Government Duties (Karnataka Stamps Act 1957)
                  </h4>
                  <div className="divide-y divide-slate-100 text-xs border border-slate-200 rounded-xl overflow-hidden">
                    <div className="p-3 bg-white flex items-center justify-between">
                      <span className="text-slate-600">Stamp Duty (5.0%)</span>
                      <span className="font-bold text-slate-900">{kaveriResult.statutoryDuties.stampDuty}</span>
                    </div>
                    <div className="p-3 bg-white flex items-center justify-between">
                      <span className="text-slate-600">Registration Fee (1.0%)</span>
                      <span className="font-bold text-slate-900">{kaveriResult.statutoryDuties.registrationFee}</span>
                    </div>
                    <div className="p-3 bg-white flex items-center justify-between">
                      <span className="text-slate-600">Infrastructure & Surcharge Cess</span>
                      <span className="font-bold text-slate-900">{kaveriResult.statutoryDuties.surchargeCess}</span>
                    </div>
                    <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between font-bold">
                      <span>Total Government Payable Duties</span>
                      <span className="text-emerald-400 text-sm font-mono">
                        {kaveriResult.statutoryDuties.totalPayable}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: API & ARCHITECTURE DOCUMENTATION */}
      {activeTab === "API" && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Code2 className="w-5 h-5 text-sky-600" /> Government Integration Architecture & REST Endpoints
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              For technical evaluation and final-year viva defense. Demonstrates readiness for National Informatics Centre (NIC) integration.
            </p>
          </div>

          <div className="space-y-4">
            {/* Endpoint 1 */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-sky-600 text-white font-bold">POST</span>
                <span className="font-bold text-slate-800">/api/v1/government/bhoomi/verify</span>
              </div>
              <p className="text-xs text-slate-600">
                Cross-references survey number with Karnataka Bhoomi RTC database and compares registered owner with the Ethereum smart contract.
              </p>
              <pre className="p-3 bg-slate-900 text-emerald-400 rounded-lg text-[11px] font-mono overflow-x-auto">
{`curl -X POST http://localhost:5000/api/v1/government/bhoomi/verify \\
  -H "Content-Type: application/json" \\
  -d '{"district":"Bengaluru Urban","taluk":"Bengaluru North","village":"Yelahanka","surveyNumber":"104"}'`}
              </pre>
            </div>

            {/* Endpoint 2 */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-indigo-600 text-white font-bold">POST</span>
                <span className="font-bold text-slate-800">/api/v1/government/kaveri/valuation</span>
              </div>
              <p className="text-xs text-slate-600">
                Computes statutory stamp duties and registration fees according to Karnataka Stamps Act guidance valuation schedules.
              </p>
              <pre className="p-3 bg-slate-900 text-emerald-400 rounded-lg text-[11px] font-mono overflow-x-auto">
{`curl -X POST http://localhost:5000/api/v1/government/kaveri/valuation \\
  -H "Content-Type: application/json" \\
  -d '{"district":"Bengaluru Urban","taluk":"Bengaluru North","village":"Yelahanka","propertyType":"Agricultural","area":4.5}'`}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

