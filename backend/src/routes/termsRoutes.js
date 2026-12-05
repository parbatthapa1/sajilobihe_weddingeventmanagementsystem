import { Router } from "express";
import { getTerms } from "../controllers/termsController.js";

const router = Router();

router.get("/", getTerms);

export default router;
