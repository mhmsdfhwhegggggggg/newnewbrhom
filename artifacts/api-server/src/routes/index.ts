import { Router, type IRouter } from "express";
import healthRouter from "./health";
import settingsRouter from "./settings";
import offersRouter from "./offers";
import packagesRouter from "./packages";
import notificationsRouter from "./notifications";
import investorsRouter from "./investors";

const router: IRouter = Router();

router.use(healthRouter);
router.use(settingsRouter);
router.use(offersRouter);
router.use(packagesRouter);
router.use(notificationsRouter);
router.use(investorsRouter);

export default router;
