import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
export const impactRouter = Router().get('/', async (_req, res, next) => { try {
    const [totalIncidents, openIncidents, verifiedIncidents, resolvedIncidents, availableOpportunities, completedCleanups, recoveredMaterials] = await Promise.all([prisma.environmentalIncident.count(), prisma.environmentalIncident.count({ where: { status: { notIn: ['RESOLVED', 'CLOSED', 'REJECTED'] } } }), prisma.environmentalIncident.count({ where: { status: 'VERIFIED' } }), prisma.environmentalIncident.count({ where: { status: { in: ['RESOLVED', 'CLOSED'] } } }), prisma.recoveryOpportunity.count({ where: { status: 'PUBLISHED' } }), prisma.recoveryOpportunity.count({ where: { status: 'COMPLETED' } }), prisma.recoveredMaterial.groupBy({ by: ['category', 'unit'], where: { verified: true }, _sum: { quantity: true } })]);
    res.json({ totalIncidents, openIncidents, verifiedIncidents, resolvedIncidents, availableOpportunities, completedCleanups, recoveredMaterials: recoveredMaterials.map(x => ({ category: x.category, unit: x.unit, quantity: Number(x._sum.quantity || 0) })) });
}
catch (e) {
    next(e);
} });
