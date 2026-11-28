import { validationResult } from 'express-validator';
import { HttpError } from '../utils/errors.js';
export const validate = (req,res,next) => { const result = validationResult(req); if (!result.isEmpty()) return next(new HttpError(400, result.array({ onlyFirstError: true })[0].msg)); next(); };
