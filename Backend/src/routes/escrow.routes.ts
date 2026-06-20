import { Router } from 'express';
import { EscrowController } from '../controllers/escrow.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const escrowController = new EscrowController();

router.use(authMiddleware);

router.get('/',        escrowController.getMyEscrows);
router.get('/:id',     escrowController.getById);

export default router;
