import { PrismaClient } from '@prisma/client';
import { auth } from '../src/lib/auth.js';

const prisma = new PrismaClient();
const credentials = [
  ['Resident Demo', 'resident@drainwatch.demo', 'ResidentPass123!'],
  ['Agency Demo One', 'agency.one@drainwatch.demo', 'AgencyPass123!'],
  ['Agency Demo Two', 'agency.two@drainwatch.demo', 'AgencyPass123!'],
  ['Agency Demo Pending', 'agency.pending@drainwatch.demo', 'AgencyPass123!'],
  ['Coordinator Demo', 'coordinator@drainwatch.demo', 'CoordinatorPass123!'],
  ['Administrator Demo', 'admin@drainwatch.demo', 'AdminPass123!'],
] as const;

async function user(name: string, email: string, password: string, role: 'RESIDENT' | 'AGENCY' | 'COORDINATOR' | 'ADMIN') {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return prisma.user.update({ where: { id: existing.id }, data: { name, role } });
  const result = await auth.api.signUpEmail({ body: { name, email, password } });
  return prisma.user.update({ where: { id: result.user.id }, data: { role } });
}
async function incident(data: { title: string; description: string; category: 'ILLEGAL_DUMPING' | 'BLOCKED_DRAINAGE' | 'FLOODING'; location: string; latitude: number; longitude: number; status: 'SUBMITTED' | 'VERIFIED' | 'RESOLVED'; reporterId: string; }) {
  const existing = await prisma.environmentalIncident.findFirst({ where: { title: data.title } });
  if (existing) return existing;
  return prisma.environmentalIncident.create({ data: { ...data, history: { create: { toStatus: data.status, note: 'Seeded development record', actorId: data.reporterId } } } });
}
async function main() {
  const [resident, agencyOneUser, agencyTwoUser, pendingAgencyUser, coordinator, admin] = await Promise.all(credentials.map(([name, email, password], index) => user(name, email, password, index === 0 ? 'RESIDENT' : index === 1 || index === 2 || index === 3 ? 'AGENCY' : index === 4 ? 'COORDINATOR' : 'ADMIN')));
  const agencyOne = await prisma.agency.upsert({ where: { userId: agencyOneUser.id }, update: { status: 'APPROVED' }, create: { userId: agencyOneUser.id, organisationName: 'GreenCycle Lagos', registrationNumber: 'GCL-2026-001', contactPerson: 'Amaka Okafor', phone: '+234 801 234 5001', address: 'Yaba, Lagos', operatingLocation: 'Lagos Mainland', description: 'Community recycling and material recovery team.', status: 'APPROVED', materials: { create: [{ category: 'PLASTIC' }, { category: 'METAL' }, { category: 'PAPER' }] } } });
  const agencyTwo = await prisma.agency.upsert({ where: { userId: agencyTwoUser.id }, update: { status: 'APPROVED' }, create: { userId: agencyTwoUser.id, organisationName: 'CleanRoute Initiative', registrationNumber: 'CRI-2026-014', contactPerson: 'Tunde Adeyemi', phone: '+234 802 345 6002', address: 'Surulere, Lagos', operatingLocation: 'Lagos Island and Mainland', description: 'Cleanup logistics and community restoration organisation.', status: 'APPROVED', materials: { create: [{ category: 'PLASTIC' }, { category: 'GLASS' }, { category: 'TEXTILE' }] } } });
  await prisma.agency.upsert({ where: { userId: pendingAgencyUser.id }, update: { status: 'PENDING' }, create: { userId: pendingAgencyUser.id, organisationName: 'EcoBridge Collectives', registrationNumber: 'EBC-2026-031', contactPerson: 'Ngozi Eze', phone: '+234 803 456 7003', address: 'Ikeja, Lagos', operatingLocation: 'Lagos Mainland', description: 'Pending community cleanup and recovery applicant.', status: 'PENDING', materials: { create: [{ category: 'PAPER' }, { category: 'TEXTILE' }] } } });
  const incidentOne = await incident({ title: 'Blocked drainage beside Community Road', description: 'Plastic packaging and silt have blocked the drainage channel beside the market entrance.', category: 'BLOCKED_DRAINAGE', location: 'Community Road, Yaba, Lagos', latitude: 6.5095, longitude: 3.3711, status: 'VERIFIED', reporterId: resident.id });
  const incidentTwo = await incident({ title: 'Illegal dumping near the pedestrian bridge', description: 'Mixed plastic and paper waste has accumulated beside the pedestrian route.', category: 'ILLEGAL_DUMPING', location: 'Mushin pedestrian bridge, Lagos', latitude: 6.5244, longitude: 3.3548, status: 'VERIFIED', reporterId: resident.id });
  const incidentThree = await incident({ title: 'Flooding after evening rainfall', description: 'Standing water is affecting access to homes after heavy rain.', category: 'FLOODING', location: 'Bariga waterfront road, Lagos', latitude: 6.5362, longitude: 3.3947, status: 'SUBMITTED', reporterId: resident.id });
  const opportunity = await prisma.recoveryOpportunity.upsert({ where: { incidentId: incidentTwo.id }, update: { status: 'PUBLISHED' }, create: { incidentId: incidentTwo.id, title: 'Mushin bridge materials recovery', description: 'Collect, sort and document recyclable materials from the verified dumping site.', materials: 'Plastic, Paper', priority: 'HIGH', status: 'PUBLISHED', location: incidentTwo.location, latitude: incidentTwo.latitude, longitude: incidentTwo.longitude } });
  const completedIncident = await incident({ title: 'Verified cleanup at the community market', description: 'A completed market-side cleanup with recyclable material recovery.', category: 'ILLEGAL_DUMPING', location: 'Alaba market access road, Lagos', latitude: 6.5151, longitude: 3.3662, status: 'RESOLVED', reporterId: resident.id });
  const completedOpportunity = await prisma.recoveryOpportunity.upsert({ where: { incidentId: completedIncident.id }, update: { status: 'COMPLETED', verifierId: coordinator.id, agencyId: agencyOne.id }, create: { incidentId: completedIncident.id, title: 'Market access road restoration', description: 'Completed cleanup and sorting intervention.', materials: 'Plastic, Metal', priority: 'MEDIUM', status: 'COMPLETED', location: completedIncident.location, latitude: completedIncident.latitude, longitude: completedIncident.longitude, agencyId: agencyOne.id, verifierId: coordinator.id } });
  const assignment = await prisma.agencyAssignment.upsert({ where: { opportunityId_agencyId: { opportunityId: completedOpportunity.id, agencyId: agencyOne.id } }, update: { status: 'COMPLETED', completedAt: new Date() }, create: { opportunityId: completedOpportunity.id, agencyId: agencyOne.id, status: 'COMPLETED', startedAt: new Date(Date.now() - 86400000 * 2), submittedAt: new Date(Date.now() - 86400000), completedAt: new Date() } });
  await prisma.interventionEvidence.deleteMany({ where: { assignmentId: assignment.id } });
  await prisma.interventionEvidence.createMany({ data: [{ assignmentId: assignment.id, kind: 'before-photo', url: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18', description: 'Before cleanup evidence' }, { assignmentId: assignment.id, kind: 'after-photo', url: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b', description: 'After cleanup evidence' }] });
  await prisma.recoveredMaterial.deleteMany({ where: { assignmentId: assignment.id } });
  await prisma.recoveredMaterial.createMany({ data: [{ assignmentId: assignment.id, category: 'PLASTIC', quantity: 42.5, unit: 'kg', description: 'Sorted plastic packaging', verified: true }, { assignmentId: assignment.id, category: 'METAL', quantity: 11, unit: 'kg', description: 'Recovered metal items', verified: true }] });
  await prisma.notification.createMany({ data: [{ userId: resident.id, type: 'INCIDENT_VERIFIED', title: 'Report verified', message: 'Your community report has been verified by a coordinator.' }, { userId: agencyOneUser.id, type: 'OPPORTUNITY_AVAILABLE', title: 'Recovery work available', message: 'A verified recovery opportunity is available for approved agencies.' }, { userId: coordinator.id, type: 'REVIEW_REQUIRED', title: 'Incident review required', message: 'A new environmental incident is waiting for review.' }] });
  console.log(`Seeded demo users, agencies, incidents and recovery records. Admin: ${admin.email}; coordinator: ${coordinator.email}; agencies: ${agencyOne.organisationName}, ${agencyTwo.organisationName}; opportunities: ${opportunity.id}, ${completedOpportunity.id}; unused seeded incident: ${incidentOne.id}, ${incidentThree.id}`);
}
main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
