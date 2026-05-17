import { Router } from 'express';
import {
  createLead,
  deleteLead,
  exportLeadsCsv,
  getLead,
  getLeads,
  updateLead,
} from '../controllers/lead.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import {
  createLeadSchema,
  leadIdSchema,
  leadQuerySchema,
  updateLeadSchema,
} from '../validators/lead.validator';

const router = Router();

router.use(authenticate);

router.get('/export/csv', validate(leadQuerySchema, 'query'), exportLeadsCsv);
router.get('/', validate(leadQuerySchema, 'query'), getLeads);
router.get('/:id', validate(leadIdSchema, 'params'), getLead);
router.post('/', validate(createLeadSchema), createLead);
router.put('/:id', validate(leadIdSchema, 'params'), validate(updateLeadSchema), updateLead);
router.delete('/:id', validate(leadIdSchema, 'params'), authorize('admin'), deleteLead);

export default router;
