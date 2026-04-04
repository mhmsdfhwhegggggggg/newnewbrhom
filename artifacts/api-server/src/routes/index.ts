import { Router, type IRouter } from "express";
import healthRouter from "./health";
import investorsRouter from "./investors";
import settingsRouter from "./settings";
import packagesRouter from "./packages";
import offersRouter from "./offers";
import notificationsRouter from "./notifications";
import withdrawRouter from "./withdraw";

const router: IRouter = Router();

router.use(healthRouter);
router.use(investorsRouter);
router.use(settingsRouter);
router.use(packagesRouter);
router.use(offersRouter);
router.use(notificationsRouter);
router.use(withdrawRouter);

export default router;
