import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { clusterHotspots } from '../modules/map/hotspots.js';
const publicPoint = (row) => ({ id: row.id, title: row.title, location: row.location, status: row.status, category: row.category, latitude: Math.round(Number(row.latitude) * 100) / 100, longitude: Math.round(Number(row.longitude) * 100) / 100 });
const bounds = (query) => { const values = ['south', 'west', 'north', 'east'].map((key) => Number(query[key])); return values.every(Number.isFinite) ? { latitude: { gte: values[0], lte: values[2] }, longitude: { gte: values[1], lte: values[3] } } : undefined; };
export const mapRouter = Router();
mapRouter.get('/incidents', async (req, res, next) => { try {
    const rows = await prisma.environmentalIncident.findMany({ where: { status: { in: ['VERIFIED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] }, ...bounds(req.query) }, take: 500, orderBy: { createdAt: 'desc' } });
    res.json(rows.map(publicPoint));
}
catch (error) {
    next(error);
} });
mapRouter.get('/opportunities', async (_req, res, next) => { try {
    const rows = await prisma.recoveryOpportunity.findMany({ where: { status: { in: ['PUBLISHED', 'ASSIGNED', 'IN_PROGRESS', 'AWAITING_VERIFICATION', 'COMPLETED'] } }, take: 500 });
    res.json(rows.map(publicPoint));
}
catch (error) {
    next(error);
} });
mapRouter.get('/cleanups', async (_req, res, next) => { try {
    const rows = await prisma.agencyAssignment.findMany({ where: { status: { in: ['IN_PROGRESS', 'AWAITING_VERIFICATION', 'COMPLETED'] } }, include: { opportunity: true }, take: 500 });
    res.json(rows.map((row) => ({ ...publicPoint(row.opportunity), assignmentId: row.id, status: row.status })));
}
catch (error) {
    next(error);
} });
mapRouter.get('/hotspots', async (_req, res, next) => { try {
    const rows = await prisma.environmentalIncident.findMany({ where: { status: 'VERIFIED', createdAt: { gte: new Date(Date.now() - 30 * 86400000) } } });
    res.json(clusterHotspots(rows));
}
catch (error) {
    next(error);
} });
mapRouter.get('/overview', async (_req, res, next) => { try {
    const [incidents, opportunities, cleanups, hotspotRows] = await Promise.all([prisma.environmentalIncident.findMany({ where: { status: { in: ['VERIFIED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] } }, take: 500 }), prisma.recoveryOpportunity.findMany({ where: { status: { in: ['PUBLISHED', 'ASSIGNED', 'IN_PROGRESS', 'AWAITING_VERIFICATION', 'COMPLETED'] } }, take: 500 }), prisma.agencyAssignment.findMany({ where: { status: { in: ['IN_PROGRESS', 'AWAITING_VERIFICATION', 'COMPLETED'] } }, include: { opportunity: true }, take: 500 }), prisma.environmentalIncident.findMany({ where: { status: 'VERIFIED', createdAt: { gte: new Date(Date.now() - 30 * 86400000) } } })]);
    res.json({ incidents: incidents.map(publicPoint), opportunities: opportunities.map(publicPoint), cleanups: cleanups.map((row) => ({ ...publicPoint(row.opportunity), assignmentId: row.id, status: row.status })), hotspots: clusterHotspots(hotspotRows) });
}
catch (error) {
    next(error);
} });
mapRouter.get('/coordinator', requireAuth, requireRoles('COORDINATOR', 'ADMIN'), async (_req, res, next) => { try {
    res.json(await prisma.environmentalIncident.findMany({ take: 1000, orderBy: { createdAt: 'desc' } }));
}
catch (error) {
    next(error);
} });
mapRouter.get('/agency', requireAuth, requireRoles('AGENCY'), async (_req, res, next) => { try {
    const agency = await prisma.agency.findUniqueOrThrow({ where: { userId: res.locals.user.id } });
    res.json(await prisma.agencyAssignment.findMany({ where: { agencyId: agency.id }, include: { opportunity: true } }));
}
catch (error) {
    next(error);
} });
