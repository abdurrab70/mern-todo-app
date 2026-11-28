import { body } from 'express-validator';
export const priorities = ['Low','Medium','High','Urgent'];
export const statuses = ['Pending','In Progress','Done'];
const title = required => { let v = body('title'); if (!required) v = v.optional(); return v.isString().bail().trim().isLength({ min: 1,max: 160 }).withMessage('Title must be 1 to 160 characters.'); };
const description = () => body('description').optional().isString().bail().trim().isLength({ max: 2000 }).withMessage('Description must be at most 2000 characters.');
export const priority = () => body('priority').isIn(priorities).withMessage('Choose a valid priority.');
export const status = () => body('status').isIn(statuses).withMessage('Choose a valid status.');
export const createValidation = [title(true), description(), body('priority').optional().isIn(priorities), body('status').optional().isIn(statuses)];
export const updateValidation = [title(false), description(), body('priority').optional().isIn(priorities), body('status').optional().isIn(statuses)];
