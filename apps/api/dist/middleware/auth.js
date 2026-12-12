import { fromNodeHeaders } from 'better-auth/node';
import { auth } from '../lib/auth.js';
export async function requireAuth(req, res, next) {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session)
        return res.status(401).json({ error: 'Authentication required' });
    res.locals.user = session.user;
    return next();
}
export function requireRoles(...roles) {
    return (req, res, next) => {
        if (!roles.includes(res.locals.user?.role))
            return res.status(403).json({ error: 'Insufficient permissions' });
        return next();
    };
}
