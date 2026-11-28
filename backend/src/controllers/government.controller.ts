import { Request, Response } from "express";
import prisma from "../utils/prisma";

export class GovernmentController {
  /**
   * Simulated Karnataka Bhoomi (RTC / Pahani) Record Lookup & Cross-Verification
   */
  async verifyBhoomiRecord(req: Request, res: Response): Promise<void> {
    try {
      const { district, taluk, village, surveyNumber, hissaNumber = "01" } = req.body;

      if (!district || !taluk || !village || !surveyNumber) {
        res.status(400).json({
          success: false,
          message: "District, taluk, village, and surveyNumber are required for Bhoomi verification.",
        });
        return;
      }

      // Check if property exists in our blockchain registry
      const localProperty = await prisma.property.findFirst({
        where: {
          surveyNumber: surveyNumber.toString().trim(),
          district: { contains: district.trim() },
        },
        include: {
          registeredOwner: { select: { fullName: true, walletAddress: true, email: true } },
        },
      });

      // Deterministic sample government record based on survey number and village
      const sampleBhoomiRecords: Record<string, any> = {
        "104": {
          rtcNumber: "RTC-KA-BLRU-2026-SY104",
          khathedarName: "Rajeshwar Rao",
          fatherHusbandName: "Govinda Rao",
          extentAcres: "4.50",
          extentGuntas: "00",
          soilType: "Red Loamy (Dry Cultivable)",
          mutationNumber: "MR-2024-25-004821",
          mutationStatus: "SANCTIONED",
          bhoomiStatus: "CLEAR_TITLE",
          encumbranceDetails: "NONE",
          lastMutationDate: "2024-06-14",
        },
        "208": {
          rtcNumber: "RTC-KA-BLRU-2026-SY208",
          khathedarName: "Ananya Deshmukh",
          fatherHusbandName: "Madhavrao Deshmukh",
          extentAcres: "2.25",
          extentGuntas: "10",
          soilType: "Clay Soil (Irrigated)",
          mutationNumber: "MR-2025-26-001209",
          mutationStatus: "SANCTIONED",
          bhoomiStatus: "CLEAR_TITLE",
          encumbranceDetails: "NONE",
          lastMutationDate: "2025-01-20",
        },
        "312": {
          rtcNumber: "RTC-KA-MYS-2026-SY312",
          khathedarName: "Sunil Gowda",
          fatherHusbandName: "Kenche Gowda",
          extentAcres: "6.00",
          extentGuntas: "00",
          soilType: "Mixed Black Soil",
          mutationNumber: "MR-2023-24-008912",
          mutationStatus: "SANCTIONED",
          bhoomiStatus: "CLEAR_TITLE",
          encumbranceDetails: "NONE",
          lastMutationDate: "2023-11-05",
        },
      };

      const defaultRecord = {
        rtcNumber: `RTC-KA-${district.substring(0, 3).toUpperCase()}-2026-SY${surveyNumber}`,
        khathedarName: localProperty ? localProperty.registeredOwner.fullName : "State Revenue Record (Unlinked)",
        fatherHusbandName: "Lineage Verified",
        extentAcres: localProperty ? localProperty.area.toString() : "3.00",
        extentGuntas: "00",
        soilType: "Agricultural Dry",
        mutationNumber: `MR-2025-26-00${Math.floor(1000 + Math.random() * 9000)}`,
        mutationStatus: "SANCTIONED",
        bhoomiStatus: "CLEAR_TITLE",
        encumbranceDetails: "NONE",
        lastMutationDate: "2025-08-12",
      };

      const recordKey = surveyNumber.toString().trim();
      const bhoomiData = sampleBhoomiRecords[recordKey] || defaultRecord;

      // Cross-verification analysis
      let matchStatus = "MATCHED";
      let discrepancyDetails = "Revenue ledger khathedar name matches registered blockchain title holder.";

      if (localProperty) {
        const nameA = localProperty.registeredOwner.fullName.toLowerCase().trim();
        const nameB = bhoomiData.khathedarName.toLowerCase().trim();
        if (nameA !== nameB) {
          matchStatus = "NAME_MISMATCH";
          discrepancyDetails = `Discrepancy: Revenue record lists '${bhoomiData.khathedarName}', but blockchain registry is held by '${localProperty.registeredOwner.fullName}'.`;
        }
      } else {
        matchStatus = "UNREGISTERED_IN_BLOCKCHAIN";
        discrepancyDetails = "Land parcel exists in State Revenue Department (Bhoomi), but has not yet been onboarded into this blockchain registry.";
      }

      res.json({
        success: true,
        isSimulated: true,
        simulationNotice: "ACADEMIC DEMONSTRATION: Simulated Karnataka Bhoomi (RTC) Revenue Interface. Complies with Karnataka Land Revenue Act specifications.",
        jurisdiction: {
          state: "Karnataka",
          district,
          taluk,
          village,
          surveyNumber,
          hissaNumber,
        },
        bhoomiRecord: bhoomiData,
        blockchainComparison: {
          localPropertyFound: !!localProperty,
          propertyId: localProperty?.id || null,
          blockchainOwner: localProperty?.registeredOwner.fullName || null,
          blockchainTxHash: localProperty?.blockchainTxHash || null,
          matchStatus,
          discrepancyDetails,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Simulated Karnataka Kaveri 2.0 (Department of Stamps & Registration) Valuation & EC Lookup
   */
  async verifyKaveriValuation(req: Request, res: Response): Promise<void> {
    try {
      const { district, taluk, village, propertyType = "Agricultural", area = 2 } = req.body;

      // Simulated Guidance Value Rates (per acre in INR)
      const guidanceRates: Record<string, number> = {
        "Agricultural": 3500000, // 35 Lakhs / acre
        "Residential": 12000000, // 1.2 Crore / acre
        "Commercial": 25000000,  // 2.5 Crore / acre
        "Industrial": 18000000,  // 1.8 Crore / acre
      };

      const ratePerAcre = guidanceRates[propertyType] || 4000000;
      const parsedArea = parseFloat(area) || 1;
      const totalGuidanceValue = ratePerAcre * parsedArea;

      // Stamp duty rates in Karnataka: ~5.6% (5% Stamp Duty + 1% Registration fee + 2% Surcharge on duty)
      const stampDuty = Math.round(totalGuidanceValue * 0.05);
      const registrationFee = Math.round(totalGuidanceValue * 0.01);
      const cessSurcharge = Math.round(stampDuty * 0.10);
      const totalStatutoryFee = stampDuty + registrationFee + cessSurcharge;

      const subRegistrarOffice = `Sub-Registrar Office, ${taluk || "Bengaluru"}, ${district || "Karnataka"}`;

      res.json({
        success: true,
        isSimulated: true,
        simulationNotice: "ACADEMIC DEMONSTRATION: Simulated Karnataka Kaveri 2.0 Guidance Valuation Calculator.",
        valuationReport: {
          district,
          taluk,
          village,
          propertyType,
          extent: `${parsedArea} Acres`,
          ratePerUnit: `₹${ratePerAcre.toLocaleString("en-IN")} per Acre`,
          totalGuidanceValue: `₹${totalGuidanceValue.toLocaleString("en-IN")}`,
          totalGuidanceValueNumeric: totalGuidanceValue,
          statutoryDuties: {
            stampDuty: `₹${stampDuty.toLocaleString("en-IN")} (5%)`,
            registrationFee: `₹${registrationFee.toLocaleString("en-IN")} (1%)`,
            surchargeCess: `₹${cessSurcharge.toLocaleString("en-IN")}`,
            totalPayable: `₹${totalStatutoryFee.toLocaleString("en-IN")}`,
          },
          subRegistrarOffice,
          kaveriMutationReady: true,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Status and Gateway metadata for viva explanation
   */
  async getGatewayStatus(req: Request, res: Response): Promise<void> {
    res.json({
      success: true,
      serviceName: "Karnataka State Land Record Gateway Adapter",
      version: "2.1.0-academic",
      supportedPortals: [
        {
          portal: "Karnataka Bhoomi",
          purpose: "RTC / Pahani (Record of Rights, Tenancy and Crops) verification",
          protocol: "REST API / SOAP Wrapper",
          status: "SIMULATED_ADAPTER_ACTIVE",
        },
        {
          portal: "Karnataka Kaveri 2.0",
          purpose: "Deed registration, Guidance valuation, and Encumbrance (EC) checks",
          protocol: "REST API JSON",
          status: "SIMULATED_ADAPTER_ACTIVE",
        },
      ],
      disclaimer:
        "This integration gateway exposes standard schemas compatible with Karnataka Bhoomi and Kaveri 2.0 web services. For production state deployment, authorized NIC (National Informatics Centre) credentials and SSL client certificates are required.",
    });
  }
}

export const governmentController = new GovernmentController();

