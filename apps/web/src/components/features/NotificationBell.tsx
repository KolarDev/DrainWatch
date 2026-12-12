const examples = [
  { title: 'Report received', message: 'Your environmental report is ready for coordinator review.' },
  { title: 'Recovery opportunity available', message: 'An approved cleanup partner can now review this work.' },
];
export function NotificationBell() { return <details className="notification-menu"><summary aria-label="Notifications">◌ <b>2</b></summary><div className="notification-panel"><div className="section-row"><strong>Notifications</strong><small>Recent activity</small></div>{examples.map((item) => <div className="notification-item is-unread" key={item.title}><strong>{item.title}</strong><span>{item.message}</span></div>)}</div></details>; }
