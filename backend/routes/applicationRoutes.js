import { Router } from "express";
import { body, param, validationResult } from "express-validator";
import {
  createApplication, deleteApplication, getApplicationById,
  getApplications, getStats, updateApplication
} from "../controllers/applicationController.js";

const router = Router();
const statuses = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Please correct the highlighted fields.",
      errors: errors.array().map(({ path, msg }) => ({ field: path, message: msg }))
    });
  }
  next();
}

const applicationRules = [
  body("company").trim().notEmpty().withMessage("Company is required.").isLength({ max: 100 }),
  body("role").trim().notEmpty().withMessage("Role is required.").isLength({ max: 100 }),
  body("location").optional({ values: "falsy" }).trim().isLength({ max: 100 }),
  body("status").optional().isIn(statuses).withMessage("Choose a valid status."),
  body("appliedDate").notEmpty().withMessage("Application date is required.").isISO8601().withMessage("Enter a valid date."),
  body("jobUrl").optional({ values: "falsy" }).trim().isURL({ require_protocol: true }).withMessage("Enter a valid URL including https://"),
  body("notes").optional().trim().isLength({ max: 2000 })
];

router.get("/", getApplications);
router.get("/stats", getStats);
router.get("/:id", param("id").isMongoId(), validate, getApplicationById);
router.post("/", applicationRules, validate, createApplication);
router.put("/:id", [
  param("id").isMongoId(),
  body("company").optional().trim().notEmpty().isLength({ max: 100 }),
  body("role").optional().trim().notEmpty().isLength({ max: 100 }),
  body("status").optional().isIn(statuses),
  body("appliedDate").optional().isISO8601(),
  body("jobUrl").optional({ values: "falsy" }).trim().isURL({ require_protocol: true }),
  body("notes").optional().trim().isLength({ max: 2000 })
], validate, updateApplication);
router.delete("/:id", param("id").isMongoId(), validate, deleteApplication);

export default router;
