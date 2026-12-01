export function errorHandler(err, req, res, next) {
 if (err.code === 11000) return res.status(409).json({ message: err.keyPattern?.username ? 'That username is already taken.' : 'A conflicting record already exists.' });
 if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid identifier.' });
 if (err.name === 'ValidationError') return res.status(400).json({ message: Object.values(err.errors)[0]?.message || 'Invalid data.' });
 const status = err.status || 500;
 if (status >= 500) console.error('Request error:', err.message);
 res.status(status).json({ message: status >= 500 ? 'Something went wrong. Please try again.' : err.message, ...(err.code ? { code: err.code } : {}), ...(err.details ? { details: err.details } : {}) });
}
