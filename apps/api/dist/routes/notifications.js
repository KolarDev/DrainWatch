import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
export const notificationsRouter = Router();
notificationsRouter.use(requireAuth);
notificationsRouter.get('/', async (_req, res, next) => { try {
    res.json(await prisma.notification.findMany({ where: { userId: res.locals.user.id }, orderBy: { createdAt: 'desc' }, take: 50 }));
}
catch (error) {
    next(error);
} });
notificationsRouter.get('/unread-count', async (_req, res, next) => { try {
    res.json({ count: await prisma.notification.count({ where: { userId: res.locals.user.id, readAt: null } }) });
}
catch (error) {
    next(error);
} });
notificationsRouter.patch('/:id/read', async (req, res, next) => { try {
    const result = await prisma.notification.updateMany({ where: { id: Number(req.params.id), userId: res.locals.user.id }, data: { readAt: new Date() } });
    if (!result.count)
        return res.status(404).json({ error: 'Notification not found' });
    res.json({ ok: true });
}
catch (error) {
    next(error);
} });
notificationsRouter.post('/read-all', async (_req, res, next) => { try {
    await prisma.notification.updateMany({ where: { userId: res.locals.user.id, readAt: null }, data: { readAt: new Date() } });
    res.json({ ok: true });
}
catch (error) {
    next(error);
} });
