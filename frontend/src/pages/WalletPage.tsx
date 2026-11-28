import React, { useState, useEffect } from "react";
import {
  Wallet,
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Copy,
  CheckCircle,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  Lock,
  Clock,
  Sparkles,
  Layers,
} from "lucide-react";
import { walletApi, transferApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { LandCoinTransaction, OwnershipTransferRequest, WalletData } from "../types";

export const WalletPage: React.FC = () => {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [transactions, setTransactions] = useState<LandCoinTransaction[]>([]);
  const [pendingPayments, setPendingPayments] = useState<OwnershipTransferRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchWallet();
  }, []);

  const fetchWallet = async () => {
    try {
      setLoading(true);
      const res = await walletApi.getDetails();
      if (res.data.success) {
        setWallet(res.data.wallet);
        setTransactions(res.data.transactions || []);
        setPendingPayments(res.data.pendingPayments || []);
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || "Failed to load wallet information.");
    } finally {
      setLoading(false);
    }
  };

  const handleClaimFaucet = async (amount: number) => {
    try {
      setClaiming(true);
      setSuccessMessage(null);
      setErrorMessage(null);
      const res = await walletApi.claimFaucet(amount);
      if (res.data.success) {
        setSuccessMessage(`🎉 ${res.data.message}`);
        await fetchWallet();
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || "Failed to claim demo tokens from faucet.");
    } finally {
      setClaiming(false);
    }
  };

  const handleConfirmPayment = async (transferId: string) => {
    try {
      setPayingId(transferId);
      setSuccessMessage(null);
      setErrorMessage(null);
      const res = await transferApi.confirmPayment(transferId);
      if (res.data.success) {
        setSuccessMessage(
          `🔒 Payment successfully locked in Escrow! Transaction Hash: ${res.data.paymentTxHash.slice(0, 18)}... The transfer is now forwarded to the Registrar for deed approval.`
        );
        await fetchWallet();
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || "Payment lock failed.");
    } finally {
      setPayingId(null);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  if (loading && !wallet) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <RefreshCw className="w-10 h-10 text-emerald-600 animate-spin" />
        <p className="text-gray-600 font-medium">Connecting to LandCoin (LDC) Smart Contract...</p>
      </div>
    );
  }

  const balance = wallet?.balance ?? 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b pb-6 gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-emerald-500 flex items-center justify-center text-white shadow-md">
              <Coins className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                LandCoin (LDC) Payment & Escrow Wallet
                <span className="text-xs bg-amber-100 text-amber-800 font-semibold px-2 py-0.5 rounded-full border border-amber-300">
                  DEMO TOKENS
                </span>
              </h1>
              <p className="text-sm text-gray-500">
                Decentralized ERC-20 payment and escrow settlement engine • 1 LDC = ₹1.00 Demo Valuation
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={fetchWallet}
          disabled={loading}
          className="inline-flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition shadow-sm self-start md:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Wallet</span>
        </button>
      </div>

      {/* Alert Notices */}
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl flex items-start space-x-3">
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-emerald-900 font-medium">{successMessage}</div>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-700 hover:text-emerald-900 text-xs font-bold">✕</button>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-xl flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-rose-900 font-medium">{errorMessage}</div>
          <button onClick={() => setErrorMessage(null)} className="text-rose-700 hover:text-rose-900 text-xs font-bold">✕</button>
        </div>
      )}

      {/* Primary Balance & Wallet Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Available Balance Card */}
        <div className="bg-gradient-to-br from-emerald-900 via-slate-900 to-indigo-950 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden border border-emerald-700/40">
          <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl"></div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs uppercase tracking-wider font-semibold text-emerald-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> LandCoin Balance
            </span>
            <span className="text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-md font-mono">
              1 LDC = ₹1.00
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-3xl font-extrabold tracking-tight">
              ₹{balance.toLocaleString()} <span className="text-lg font-semibold text-emerald-400">LDC</span>
            </div>
            <p className="text-xs text-slate-300">
              Demo Purchasing Power: ₹{balance.toLocaleString()} INR
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-700/50 flex items-center justify-between text-xs text-slate-400">
            <span>On-Chain Verified:</span>
            <span className="font-mono text-emerald-300 font-medium">
              {wallet?.onChainBalance || "0"} LDC
            </span>
          </div>
        </div>

        {/* Connected Wallet Account */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider font-semibold text-gray-500 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-indigo-600" /> Account Wallet
              </span>
              <span className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-full">
                {user?.role}
              </span>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-semibold text-gray-900">{user?.fullName}</div>
              <div className="flex items-center space-x-2 bg-gray-50 p-2 rounded-lg border border-gray-200 font-mono text-xs text-gray-700">
                <span className="truncate">{wallet?.address}</span>
                <button
                  onClick={() => copyToClipboard(wallet?.address || "", "wallet")}
                  className="text-gray-400 hover:text-indigo-600 transition"
                  title="Copy address"
                >
                  {copied === "wallet" ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100 space-y-1.5 text-xs text-gray-500">
            <div className="flex justify-between">
              <span>Network:</span>
              <span className="font-medium text-gray-700">Localhost:8545 (31337)</span>
            </div>
            <div className="flex justify-between">
              <span>Smart Contract:</span>
              <span className="font-mono text-gray-700">{wallet?.contractAddress.slice(0, 10)}...</span>
            </div>
          </div>
        </div>

        {/* Demo Token Faucet Card */}
        <div className="bg-gradient-to-br from-amber-50 to-emerald-50 rounded-2xl p-6 border border-amber-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-wider font-semibold text-amber-800 flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-amber-600" /> Self-Service Faucet
              </span>
              <span className="text-xs bg-amber-200 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                FREE TEST TOKENS
              </span>
            </div>
            <p className="text-xs text-gray-600 mb-4">
              Need LandCoin to purchase land or test escrow? Claim free demo LDC tokens directly into your account:
            </p>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleClaimFaucet(1000000)}
                disabled={claiming}
                className="px-2.5 py-2 bg-white hover:bg-amber-100/70 border border-amber-300 rounded-lg text-xs font-semibold text-amber-900 transition shadow-sm text-center disabled:opacity-50"
              >
                + ₹10 Lakh
              </button>
              <button
                onClick={() => handleClaimFaucet(5000000)}
                disabled={claiming}
                className="px-2.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition shadow-sm text-center disabled:opacity-50"
              >
                + ₹50 Lakh
              </button>
              <button
                onClick={() => handleClaimFaucet(10000000)}
                disabled={claiming}
                className="px-2.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition shadow-sm text-center disabled:opacity-50"
              >
                + ₹1 Crore
              </button>
            </div>
          </div>

          <p className="text-[11px] text-amber-800/80 mt-3 font-medium">
            💡 1 LDC = ₹1.00. Clearly labeled for academic demonstration only.
          </p>
        </div>
      </div>

      {/* Pending Escrow Payments (Action Required by Buyer) */}
      {pendingPayments.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-indigo-500/10 border-2 border-amber-400 rounded-2xl p-6 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Lock className="w-5 h-5 text-amber-600" />
              <h2 className="text-lg font-bold text-gray-900">
                Action Required: Lock Land Purchase Payment into Escrow ({pendingPayments.length})
              </h2>
            </div>
            <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2.5 py-1 rounded-full border border-amber-300">
              Awaiting Buyer Deposit
            </span>
          </div>

          <p className="text-xs text-gray-600">
            The landowner has officially accepted your purchase offer. Transfer the agreed consideration into the LandEscrow smart contract. Funds are locked securely and will only be released to the seller after the Government Registrar inspects and approves the registered title deed.
          </p>

          <div className="space-y-3">
            {pendingPayments.map((item) => {
              const amount = item.escrowAmount || item.agreedPrice || item.property?.askingPrice || 5000000;
              const hasEnough = balance >= amount;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl p-4 border border-amber-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-gray-900 text-base">{item.property?.propertyTitle}</span>
                      <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-mono">
                        Survey: {item.property?.surveyNumber}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 flex flex-wrap gap-x-4">
                      <span>Location: {item.property?.district}, {item.property?.taluk}</span>
                      <span>Seller: {item.seller?.fullName}</span>
                      <span>Application Ref: {item.requestId}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 self-end md:self-auto">
                    <div className="text-right">
                      <div className="text-xs text-gray-500 font-medium">Agreed Consideration</div>
                      <div className="text-lg font-extrabold text-emerald-700 font-mono">
                        ₹{amount.toLocaleString()} LDC
                      </div>
                    </div>

                    <button
                      onClick={() => handleConfirmPayment(item.id)}
                      disabled={payingId === item.id || !hasEnough}
                      className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-bold shadow-md transition ${
                        hasEnough
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      }`}
                    >
                      <Lock className="w-4 h-4" />
                      <span>{payingId === item.id ? "Locking into Escrow..." : "Confirm & Lock into Escrow"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Escrow Workflow Architecture Diagram / Summary */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-md border border-slate-800 space-y-4">
        <div className="flex items-center space-x-2">
          <Layers className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-bold text-white">How LandCoin Escrow Works</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 space-y-1.5">
            <div className="font-bold text-amber-400 flex items-center gap-1.5">
              <span>1</span> Landowner Accepts Offer
            </div>
            <p className="text-slate-300">
              Landowner evaluates competing buyer offers and selects ONE buyer. An escrow instance is initialized.
            </p>
          </div>

          <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 space-y-1.5">
            <div className="font-bold text-indigo-400 flex items-center gap-1.5">
              <span>2</span> Buyer Locks Payment
            </div>
            <p className="text-slate-300">
              Buyer confirms payment through LandCoin wallet. Tokens are pulled into the <code>LandEscrow</code> contract.
            </p>
          </div>

          <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 space-y-1.5">
            <div className="font-bold text-emerald-400 flex items-center gap-1.5">
              <span>3</span> Registrar Deed Review
            </div>
            <p className="text-slate-300">
              Government Registrar inspects Bhoomi survey records, IPFS cryptographic deed, and verifies payment lock.
            </p>
          </div>

          <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 space-y-1.5">
            <div className="font-bold text-purple-400 flex items-center gap-1.5">
              <span>4</span> Atomic Settlement / Refund
            </div>
            <p className="text-slate-300">
              On approval: funds release to seller & deed mutates. On rejection: funds refund automatically to buyer.
            </p>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-gray-500" />
            <div>
              <h2 className="text-base font-bold text-gray-900">LandCoin & Escrow Transaction History</h2>
              <p className="text-xs text-gray-500">
                Complete audit trail of all payments, escrow deposits, releases, and faucet mints
              </p>
            </div>
          </div>
          <span className="text-xs text-gray-500 font-medium bg-gray-100 px-2.5 py-1 rounded-full self-start sm:self-auto">
            {transactions.length} record{transactions.length === 1 ? "" : "s"}
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="p-12 text-center text-gray-500 space-y-2">
            <Coins className="w-10 h-10 text-gray-400 mx-auto" />
            <p className="font-semibold text-gray-700">No LandCoin transactions recorded yet.</p>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              Claim test tokens above or initiate a land purchase offer to create escrow payments and receipts.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
              <thead className="bg-gray-50 uppercase font-semibold text-gray-600 tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Type & Direction</th>
                  <th className="px-5 py-3.5">Amount (LDC)</th>
                  <th className="px-5 py-3.5">
                    {user?.role === "BUYER" ? "Receiver Name (Landowner)" : user?.role === "LANDOWNER" ? "Sender Name (Buyer)" : "Counterparty"}
                  </th>
                  <th className="px-5 py-3.5">Property Details</th>
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-5 py-3.5">Date & Time</th>
                  <th className="px-5 py-3.5 text-center">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transactions.map((tx) => {
                  // Determine flow direction for current user
                  const isDeposit = tx.txType === "ESCROW_DEPOSIT";
                  const isRelease = tx.txType === "ESCROW_RELEASE";
                  const isRefund = tx.txType === "ESCROW_REFUND";
                  const isFaucet = tx.txType === "FAUCET_MINT";

                  const isDebit = isDeposit && (tx.fromUserId === user?.id || user?.role === "BUYER");
                  const isCredit =
                    isFaucet ||
                    isRefund ||
                    (isRelease && (tx.toUserId === user?.id || user?.role === "LANDOWNER"));

                  // Counterparty resolution
                  let counterpartyLabel = "Counterparty";
                  let counterpartyName = "—";
                  let counterpartySub = "";

                  if (isDeposit) {
                    counterpartyLabel = "Receiver (Landowner)";
                    counterpartyName =
                      tx.transferRequest?.seller?.fullName ||
                      tx.toUser?.fullName ||
                      "Registered Landowner";
                    counterpartySub = tx.transferRequest?.seller?.email || "";
                  } else if (isRelease) {
                    counterpartyLabel = "Sender (Buyer)";
                    counterpartyName =
                      tx.transferRequest?.buyer?.fullName ||
                      tx.fromUser?.fullName ||
                      "Verified Buyer";
                    counterpartySub = tx.transferRequest?.buyer?.email || "";
                  } else if (isRefund) {
                    counterpartyLabel = "Refund From";
                    counterpartyName = "LandEscrow Smart Contract";
                    counterpartySub = "Rejection Refund";
                  } else if (isFaucet) {
                    counterpartyLabel = "Minted By";
                    counterpartyName = "Demo Token Faucet";
                    counterpartySub = "System Test Grant";
                  }

                  // Property Details
                  const propertyTitle =
                    tx.transferRequest?.property?.propertyTitle ||
                    (tx.note && tx.note.includes("Property:")
                      ? tx.note.split("Property:")[1]?.split("(")[0]?.trim()
                      : null);
                  const surveyNo =
                    tx.transferRequest?.property?.surveyNumber ||
                    (tx.note && tx.note.includes("Survey:")
                      ? tx.note.split("Survey:")[1]?.replace(")", "")?.trim()
                      : null);
                  const propId = tx.propertyId || tx.transferRequest?.propertyId;

                  // Payment Status resolution
                  let statusBadge = (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      <CheckCircle className="w-3 h-3 text-emerald-600" /> Confirmed
                    </span>
                  );

                  if (isDeposit) {
                    const reqPayStatus = tx.transferRequest?.paymentStatus;
                    if (reqPayStatus === "COMPLETED") {
                      statusBadge = (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                          <CheckCircle className="w-3 h-3 text-emerald-600" /> Completed (Released)
                        </span>
                      );
                    } else if (reqPayStatus === "REFUNDED") {
                      statusBadge = (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-800 bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded-full">
                          <RefreshCw className="w-3 h-3 text-purple-600" /> Refunded
                        </span>
                      );
                    } else {
                      statusBadge = (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
                          <Lock className="w-3 h-3 text-indigo-600" /> Payment Locked in Escrow
                        </span>
                      );
                    }
                  } else if (isRelease) {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                        <CheckCircle className="w-3 h-3 text-emerald-600" /> Payment Received / Settled
                      </span>
                    );
                  } else if (isRefund) {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-800 bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded-full">
                        <RefreshCw className="w-3 h-3 text-purple-600" /> Escrow Refunded
                      </span>
                    );
                  }

                  return (
                    <tr key={tx.id} className="hover:bg-gray-50/80 transition">
                      {/* Type & Direction */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        {isDebit ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-7 h-7 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                              <ArrowUpRight className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-bold text-gray-900">Escrow Payment</div>
                              <div className="text-[10px] text-rose-600 font-semibold">Outgoing Debit</div>
                            </div>
                          </div>
                        ) : isRelease ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                              <ArrowDownLeft className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-bold text-gray-900">Escrow Release</div>
                              <div className="text-[10px] text-emerald-600 font-semibold">Payment Received</div>
                            </div>
                          </div>
                        ) : isRefund ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-7 h-7 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                              <RefreshCw className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <div className="font-bold text-gray-900">Escrow Refund</div>
                              <div className="text-[10px] text-purple-600 font-semibold">Credited Back</div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <div className="w-7 h-7 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                              <Coins className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-bold text-gray-900">Faucet Mint</div>
                              <div className="text-[10px] text-sky-600 font-semibold">Demo Tokens Claimed</div>
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Amount */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div
                          className={`font-mono text-sm font-extrabold ${
                            isDebit ? "text-rose-600" : "text-emerald-700"
                          }`}
                        >
                          {isDebit ? "-" : "+"} ₹{tx.amount.toLocaleString()}{" "}
                          <span className="text-xs font-semibold">LDC</span>
                        </div>
                        <div className="text-[10px] text-gray-400 font-medium">1 LDC = ₹1.00 INR</div>
                      </td>

                      {/* Counterparty */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="font-semibold text-gray-900">{counterpartyName}</div>
                        {counterpartySub && (
                          <div className="text-[11px] text-gray-500 font-mono">{counterpartySub}</div>
                        )}
                      </td>

                      {/* Property Details */}
                      <td className="px-5 py-4">
                        {propertyTitle ? (
                          <div className="space-y-0.5 max-w-xs">
                            <div className="font-bold text-gray-900 truncate" title={propertyTitle}>
                              {propertyTitle}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-gray-500">
                              {surveyNo && (
                                <span className="bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded font-mono">
                                  Survey: {surveyNo}
                                </span>
                              )}
                              {propId && (
                                <span className="text-[10px] font-mono text-gray-400 truncate max-w-[120px]" title={propId}>
                                  ID: {propId.slice(0, 10)}...
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="text-gray-400 italic text-[11px]">
                            {tx.note || "No property associated"}
                          </div>
                        )}
                      </td>

                      {/* Transaction ID */}
                      <td className="px-5 py-4 whitespace-nowrap font-mono text-xs text-gray-600">
                        <div className="flex items-center space-x-1.5">
                          <span className="truncate max-w-[120px]" title={tx.txHash}>
                            {tx.txHash.slice(0, 14)}...
                          </span>
                          <button
                            onClick={() => copyToClipboard(tx.txHash, tx.id)}
                            className="text-gray-400 hover:text-gray-700 p-1 rounded hover:bg-gray-100 transition"
                            title="Copy full transaction ID / hash"
                          >
                            {copied === tx.id ? (
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-gray-600">
                        <div className="font-medium">
                          {new Date(tx.createdAt).toLocaleDateString(undefined, {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {new Date(tx.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </div>
                      </td>

                      {/* Payment Status */}
                      <td className="px-5 py-4 whitespace-nowrap text-center">{statusBadge}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
