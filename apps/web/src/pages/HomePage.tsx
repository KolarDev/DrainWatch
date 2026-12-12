import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { incidentApi } from '../services/incidentApi';
import { opportunityApi } from '../services/opportunityApi';
import { impactApi } from '../services/impactApi';
import { useAuthStore } from '../store/authStore';
import { OSMMap } from '../components/features/OSMMap';
import { IncidentCard } from '../components/features/IncidentCard';
import { OpportunityCard } from '../components/features/OpportunityCard';
import { SectionHeading } from '../components/ui/SectionHeading';
import { EmptyState, ErrorNotice, LoadingState } from '../components/ui/PageStates';

export function HomePage() {
  const user = useAuthStore((state) => state.user);
  const incidents = useQuery({
    queryKey: ['incidents', 'public'],
    queryFn: incidentApi.list,
  });
  const opportunities = useQuery({
    queryKey: ['opportunities', 'public'],
    queryFn: opportunityApi.list,
  });
  const impact = useQuery({ queryKey: ['impact'], queryFn: impactApi.summary });
  const reports = incidents.data || [];
  const publicWork = (opportunities.data || []).filter((item) =>
    ['Published', 'Completed'].includes(item.status),
  );
  return (
    <>
      <section className="hero-section">
        <div className="content-wrap hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Community environmental intelligence</span>
            <h1>
              Cleaner drains.
              <br />
              Stronger <em>communities.</em>
            </h1>
            <p>
              Report local flooding, blocked drains, and illegal dumping. Help coordinate cleanups
              and follow the recovery that comes after.
            </p>
            <div className="hero-actions">
              <Link
                className="button button-primary button-large"
                to={user?.role === 'Resident' ? '/report' : user ? '/workspace' : '/login'}
              >
                Report an issue <span aria-hidden="true">↗</span>
              </Link>
              <a className="button button-secondary button-large" href="#activity">
                Explore activity
              </a>
            </div>
            <div className="trust-line">
              <i /> Community reports · Verified recovery · Measurable change
            </div>
          </div>
          <div className="hero-map">
            <div className="map-card-heading">
              <div>
                <span className="eyebrow">Around your community</span>
                <h2>Live activity map</h2>
              </div>
              <span className="live-dot">LIVE DATA</span>
            </div>
            <OSMMap
              incidents={reports}
              opportunities={(opportunities.data || []).filter((item) =>
                ['Published', 'Completed'].includes(item.status),
              )}
            />
            {(incidents.isLoading || opportunities.isLoading) && (
              <LoadingState label="Loading community activity…" />
            )}
            {incidents.isError && (
              <ErrorNotice>
                Incident markers are unavailable. The base map is still available.
              </ErrorNotice>
            )}
            {opportunities.isError && (
              <ErrorNotice>
                Recovery markers are unavailable. The base map is still available.
              </ErrorNotice>
            )}
            <div className="hero-map-stats">
              <span>
                <strong>{impact.data?.totalIncidents ?? '—'}</strong>reports
              </span>
              <span>
                <strong>{impact.data?.completedCleanups ?? '—'}</strong>verified cleanups
              </span>
              <span>
                <strong>
                  {(impact.data?.recoveredMaterials ?? [])
                    .reduce((sum, item) => sum + item.quantity, 0)
                    .toLocaleString()}
                </strong>
                units recovered
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="section-block" id="activity">
        <div className="content-wrap">
          <SectionHeading eyebrow="Local action, in motion" title="See what’s happening">
            Reports and recovery work shared by the community.
          </SectionHeading>
          <div className="activity-grid">
            <div>
              <div className="section-row">
                <h3>Recent reports</h3>
                <Link className="text-link" to="/report">
                  Report an issue →
                </Link>
              </div>
              {incidents.isLoading ? (
                <LoadingState />
              ) : incidents.isError ? (
                <ErrorNotice>{incidents.error.message}</ErrorNotice>
              ) : reports.length ? (
                <div className="record-grid">
                  {reports.slice(0, 4).map((incident) => (
                    <IncidentCard key={incident.id} incident={incident} />
                  ))}
                </div>
              ) : (
                <EmptyState title="No community reports yet">
                  Be the first to share an environmental issue.
                </EmptyState>
              )}
            </div>
            <div>
              <div className="section-row">
                <h3>Recovery opportunities</h3>
                <Link className="text-link" to="/impact">
                  View impact →
                </Link>
              </div>
              {opportunities.isLoading ? (
                <LoadingState />
              ) : opportunities.isError ? (
                <ErrorNotice>{opportunities.error.message}</ErrorNotice>
              ) : publicWork.length ? (
                <div className="stack-list">
                  {publicWork.slice(0, 3).map((opportunity) => (
                    <OpportunityCard key={opportunity.id} opportunity={opportunity} />
                  ))}
                </div>
              ) : (
                <EmptyState title="No public recovery work yet">
                  Published opportunities will appear here.
                </EmptyState>
              )}
            </div>
          </div>
        </div>
      </section>
      <section className="workflow-band">
        <div className="content-wrap">
          <SectionHeading
            eyebrow="From report to recovery"
            title="A clear path from concern to cleanup."
          />
          <div className="workflow-grid">
            {[
              [
                '01 / REPORT',
                'Share what you see',
                'Submit a location and description of the environmental issue.',
              ],
              [
                '02 / REVIEW',
                'Coordinators verify',
                'Local teams review reports and identify priority sites.',
              ],
              [
                '03 / RECOVER',
                'Partners take action',
                'Approved recovery agencies carry out cleanup work.',
              ],
              [
                '04 / RESTORE',
                'Impact is confirmed',
                'Coordinators verify evidence before recovery is counted.',
              ],
            ].map(([step, title, detail]) => (
              <article key={step} className="workflow-step">
                <b>{step}</b>
                <h3>{title}</h3>
                <p>{detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
