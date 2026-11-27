import { getDashboardController, getVacancyPipelineController } from "#/controllers/dashboard/dashboardController.js";
import { authenticateUser } from "#/middlewares/authentication/auth.js";
import { Router } from "express";

const router = Router();

router.use(authenticateUser);

router.get("/", getDashboardController);
router.get("/vacancy/:vacancyId", getVacancyPipelineController);

export default router;
