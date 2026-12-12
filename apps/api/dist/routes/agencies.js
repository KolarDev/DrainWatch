import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { auth } from '../lib/auth.js';
export const agenciesRouter = Router();
agenciesRouter.post('/register', async (req, res, next) => {
    try {
        const input = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8), organisationName: z.string().min(2), registrationNumber: z.string().optional(), contactPerson: z.string().min(2), phone: z.string().min(5), address: z.string().min(3), materials: z.string().min(2) }).parse(req.body);
        const result = await auth.api.signUpEmail({ body: { name: input.name, email: input.email, password: input.password } });
        await prisma.agency.create({ data: { organisationName: input.organisationName, registrationNumber: input.registrationNumber, contactPerson: input.contactPerson, phone: input.phone, address: input.address, userId: result.user.id, materials: { create: input.materials.split(',').map((category) => ({ category: category.trim().toUpperCase().replace(/ /g, '_') })) } } });
        res.status(201).json({ user: result.user });
    }
    catch (error) {
        next(error);
    }
});
agenciesRouter.get('/', requireAuth, requireRoles('COORDINATOR', 'ADMIN'), async (_req, res, next) => { try {
    res.json(await prisma.agency.findMany({ include: { materials: true } }));
}
catch (e) {
    next(e);
} });
agenciesRouter.get('/mine', requireAuth, requireRoles('AGENCY'), async (_req, res, next) => { try {
    res.json(await prisma.agency.findUnique({ where: { userId: res.locals.user.id }, include: { materials: true } }));
}
catch (e) {
    next(e);
} });
agenciesRouter.patch('/:id/status', requireAuth, requireRoles('COORDINATOR', 'ADMIN'), async (req, res, next) => { try {
    const status = z.enum(['APPROVED', 'REJECTED', 'SUSPENDED']).parse(String(req.query.status).toUpperCase());
    res.json(await prisma.agency.update({ where: { id: Number(req.params.id) }, data: { status } }));
}
catch (e) {
    next(e);
} });
