import { Router } from "express";
import { propertyController } from "../controllers/property.controller";
import { authenticate, optionalAuthenticate, authorize } from "../middleware/auth";
import { uploadMiddleware } from "../middleware/upload";
import { UserRole } from "../types";

const router = Router();

// Publicly browseable & role-governed property records
router.get("/", optionalAuthenticate, (req, res) => propertyController.getAllProperties(req, res));
router.get("/landowners", authenticate, (req, res) => propertyController.getLandowners(req, res));
router.get("/templates/:type", (req, res) => propertyController.downloadDocumentTemplate(req, res));
router.get("/deed-template", (req, res) => propertyController.downloadDocumentTemplate(req, res));
router.get("/my-properties", authenticate, (req, res) => propertyController.getMyProperties(req, res));

// Pre-flight standalone document OCR & format validation (supports single and multi-document bundles)
router.post(
  "/validate-document",
  authenticate,
  uploadMiddleware.any(),
  (req, res) => propertyController.validateDocumentStandalone(req, res)
);

// Land registration application routes (supports multiple land documents: RTC, Sale Deed, Vamshavruksha, EC)
router.post(
  "/apply",
  authenticate,
  uploadMiddleware.any(),
  (req, res) => propertyController.submitApplication(req, res)
);

router.get("/applications", authenticate, (req, res) =>
  propertyController.getApplications(req, res)
);

router.get("/applications/all", authenticate, (req, res) =>
  propertyController.getApplications(req, res)
);

router.get("/applications/:id", authenticate, (req, res) =>
  propertyController.getApplicationById(req, res)
);

router.post(
  "/applications/:id/review",
  authenticate,
  authorize(UserRole.REGISTRAR, UserRole.ADMIN),
  (req, res) => propertyController.reviewApplication(req, res)
);

// Parametric property ID lookup MUST come after specific subroutes to prevent shadowing
router.get("/:id", authenticate, (req, res) => propertyController.getPropertyById(req, res));

export default router;
