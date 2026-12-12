import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
const createSchema = z.object({ title: z.string().min(3), description: z.string().min(10), category: z.enum(['IllegalDumping', 'BlockedDrainage', 'Flooding', 'Other', 'ILLEGAL_DUMPING', 'BLOCKED_DRAINAGE', 'FLOODING', 'OTHER']), location: z.string().min(2), latitude: z.number(), longitude: z.number(), imageUrl: z.string().nullable().optional() });
const normalize = (value) => value.replace(/[A-Z]/g, (letter) => `_${letter}`).toUpperCase().replace(/^_/, '');
export const incidentsRouter = Router();
incidentsRouter.get('/', async (_req, res, next) => { try {
    const rows = await prisma.environmentalIncident.findMany({ where: { status: { not: 'REJECTED' } }, include: { images: true }, orderBy: { createdAt: 'desc' } });
    res.json(rows);
}
catch (error) {
    next(error);
} });
incidentsRouter.get('/mine', requireAuth, async (_req, res, next) => { try {
    res.json(await prisma.environmentalIncident.findMany({ where: { reporterId: res.locals.user.id }, include: { images: true }, orderBy: { createdAt: 'desc' } }));
}
catch (error) {
    next(error);
} });
incidentsRouter.get('/:id', async (req, res, next) => { try {
    const row = await prisma.environmentalIncident.findUnique({ where: { id: Number(req.params.id) }, include: { images: true, history: true } });
    if (!row)
        return res.status(404).json({ error: 'Incident not found' });
    res.json({ ...row, latitude: Math.round(Number(row.latitude) * 100) / 100, longitude: Math.round(Number(row.longitude) * 100) / 100, reporterId: undefined, history: undefined });
}
catch (error) {
    next(error);
} });
incidentsRouter.post('/', requireAuth, requireRoles('RESIDENT'), async (req, res, next) => { try {
    const input = createSchema.parse(req.body);
    const row = await prisma.environmentalIncident.create({ data: { ...input, category: normalize(input.category), reporterId: res.locals.user.id, images: input.imageUrl ? { create: [{ url: input.imageUrl, mimeType: 'image/*', sizeBytes: 0 }] } : undefined } });
    res.status(201).json(row);
}
catch (error) {
    next(error);
} });
incidentsRouter.patch('/:id/status', requireAuth, requireRoles('COORDINATOR', 'ADMIN'), async (req, res, next) => { try {
    const input = z.object({ status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'VERIFIED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED', 'CLOSED']), note: z.string().max(1000).optional() }).parse(req.body);
    const id = Number(req.params.id);
    const current = await prisma.environmentalIncident.findUniqueOrThrow({ where: { id } });
    const row = await prisma.$transaction(async (tx) => { const updated = await tx.environmentalIncident.update({ where: { id }, data: { status: input.status } }); await tx.incidentStatusHistory.create({ data: { incidentId: id, actorId: res.locals.user.id, fromStatus: current.status, toStatus: input.status, note: input.note } }); return updated; });
    res.json(row);
}
catch (error) {
    next(error);
} });
incidentsRouter.post('/:id/opportunities', requireAuth, requireRoles('COORDINATOR', 'ADMIN'), async (req, res, next) => { try {
    const input = z.object({ title: z.string().min(3), description: z.string().min(10), materials: z.string().min(2), priority: z.string().min(2) }).parse(req.body);
    const incident = await prisma.environmentalIncident.findUniqueOrThrow({ where: { id: Number(req.params.id) } });
    if (incident.status !== 'VERIFIED' || incident.category === 'FLOODING' || incident.category === 'BLOCKED_DRAINAGE')
        return res.status(409).json({ error: 'Incident is not eligible for recovery' });
    const row = await prisma.recoveryOpportunity.create({ data: { ...input, incidentId: incident.id, location: incident.location, latitude: incident.latitude, longitude: incident.longitude, status: 'DRAFT' } });
    res.status(201).json(row);
}
catch (error) {
    next(error);
} });
