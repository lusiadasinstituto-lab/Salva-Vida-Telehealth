import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import doctorsRouter from "./doctors";
import aiRouter from "./ai";
import consultationsRouter from "./consultations";
import messagesRouter from "./messages";
import prescriptionsRouter from "./prescriptions";
import vitalsRouter from "./vitals";
import timelineRouter from "./timeline";
import reviewsRouter from "./reviews";
import creditsRouter from "./credits";
import pharmacyRouter from "./pharmacy";
import adminRouter from "./admin";
import notificationsRouter from "./notifications";
import contactRouter from "./contact";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(doctorsRouter);
router.use(aiRouter);
router.use(consultationsRouter);
router.use(messagesRouter);
router.use(prescriptionsRouter);
router.use(vitalsRouter);
router.use(timelineRouter);
router.use(reviewsRouter);
router.use(creditsRouter);
router.use(pharmacyRouter);
router.use(adminRouter);
router.use(notificationsRouter);
router.use(contactRouter);

export default router;
