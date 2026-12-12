import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
export const opportunitiesRouter = Router();
opportunitiesRouter.get('/', async (_req, res, next) => { try {
    res.json(await prisma.recoveryOpportunity.findMany({ where: { status: { in: ['PUBLISHED', 'COMPLETED'] } }, orderBy: { createdAt: 'desc' } }));
}
catch (e) {
    next(e);
} });
opportunitiesRouter.get('/mine', requireAuth, requireRoles('AGENCY'), async (_req, res, next) => { try {
    const agency = await prisma.agency.findUniqueOrThrow({ where: { userId: res.locals.user.id } });
    res.json(await prisma.recoveryOpportunity.findMany({ where: { agencyId: agency.id } }));
}
catch (e) {
    next(e);
} });
opportunitiesRouter.get('/:id', async (req, res, next) => { try {
    const row = await prisma.recoveryOpportunity.findUnique({ where: { id: Number(req.params.id) }, include: { assignments: true } });
    if (!row)
        return res.status(404).json({ error: 'Opportunity not found' });
    res.json({ ...row, latitude: Math.round(Number(row.latitude) * 100) / 100, longitude: Math.round(Number(row.longitude) * 100) / 100, assignments: undefined, agencyId: undefined });
}
catch (e) {
    next(e);
} });
opportunitiesRouter.post('/:id/accept', requireAuth, requireRoles('AGENCY'), async (req, res, next) => { try {
    const agency = await prisma.agency.findUniqueOrThrow({ where: { userId: res.locals.user.id } });
    if (agency.status !== 'APPROVED')
        return res.status(403).json({ error: 'Agency approval required' });
    const row = await prisma.$transaction(async (tx) => { const opportunity = await tx.recoveryOpportunity.findUniqueOrThrow({ where: { id: Number(req.params.id) } }); if (opportunity.status !== 'PUBLISHED')
        throw new Error('Opportunity is no longer available'); const assignment = await tx.agencyAssignment.create({ data: { opportunityId: opportunity.id, agencyId: agency.id } }); await tx.recoveryOpportunity.update({ where: { id: opportunity.id }, data: { status: 'ASSIGNED', agencyId: agency.id } }); return assignment; });
    res.status(201).json(row);
}
catch (e) {
    next(e);
} });
opportunitiesRouter.post('/:id/start', requireAuth, requireRoles('AGENCY'), async (req, res, next) => { try {
    const agency = await prisma.agency.findUniqueOrThrow({ where: { userId: res.locals.user.id } });
    const row = await prisma.agencyAssignment.updateMany({ where: { opportunityId: Number(req.params.id), agencyId: agency.id, status: 'ASSIGNED' }, data: { status: 'IN_PROGRESS', startedAt: new Date() } });
    if (!row.count)
        return res.status(409).json({ error: 'Invalid assignment' });
    res.json(row);
}
catch (e) {
    next(e);
} });
opportunitiesRouter.post('/:id/submit', requireAuth, requireRoles('AGENCY'), async (req, res, next) => { try {
    const agency = await prisma.agency.findUniqueOrThrow({ where: { userId: res.locals.user.id } });
    const input = z.object({ completionNotes: z.string().min(2), beforePhotos: z.array(z.string().url()), afterPhotos: z.array(z.string().url()), materials: z.array(z.object({ category: z.string(), quantity: z.number().positive(), unit: z.string() })) }).parse(req.body);
    const assignment = await prisma.agencyAssignment.findFirstOrThrow({ where: { opportunityId: Number(req.params.id), agencyId: agency.id, status: 'IN_PROGRESS' } });
    const row = await prisma.$transaction(async (tx) => { for (const url of [...input.beforePhotos, ...input.afterPhotos])
        await tx.interventionEvidence.create({ data: { assignmentId: assignment.id, kind: 'photo', url, description: input.completionNotes } }); for (const material of input.materials)
        await tx.recoveredMaterial.create({ data: { assignmentId: assignment.id, category: material.category, quantity: material.quantity, unit: material.unit } }); return tx.agencyAssignment.update({ where: { id: assignment.id }, data: { status: 'AWAITING_VERIFICATION', submittedAt: new Date() } }); });
    res.json(row);
}
catch (e) {
    next(e);
} });
opportunitiesRouter.post('/:id/verify', requireAuth, requireRoles('COORDINATOR', 'ADMIN'), async (req, res, next) => { try {
    const row = await prisma.agencyAssignment.updateMany({ where: { opportunityId: Number(req.params.id), status: 'AWAITING_VERIFICATION' }, data: { status: 'COMPLETED', completedAt: new Date() } });
    if (!row.count)
        return res.status(409).json({ error: 'No submitted assignment' });
    const opportunity = await prisma.recoveryOpportunity.update({ where: { id: Number(req.params.id) }, data: { status: 'COMPLETED', verifierId: res.locals.user.id } });
    await prisma.recoveredMaterial.updateMany({ where: { assignment: { opportunityId: opportunity.id } }, data: { verified: true } });
    res.json(opportunity);
}
catch (e) {
    next(e);
} });
