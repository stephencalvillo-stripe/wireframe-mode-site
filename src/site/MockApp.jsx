// A made-up product screen for the hero demo. It is rendered twice, once in
// full color and once as a wireframe, and the two are stacked. `picked` brings
// the revenue chart back to color inside the wireframe copy, like a pick does
// in the real tool. Real text is used everywhere so line lengths are honest;
// the wireframe palette just turns text into blocks (see heroDemo.css).

const RAIL = [0, 1, 2, 3, 4];

const STATS = [
  { label: 'Gross volume', value: '$128,430', delta: '+12.4%', tone: 'ok' },
  { label: 'New customers', value: '1,284', delta: '+4.1%', tone: 'ok' },
  { label: 'Refunds', value: '$2,106', delta: '-0.8%', tone: 'warn' },
];

const BARS = [38, 52, 44, 66, 58, 74, 62, 86, 70, 94, 80, 100];

const CUSTOMERS = [
  { name: 'Acme Co.', amount: '$18.2k', status: 'Paid', tone: 'ok' },
  { name: 'Lumen Labs', amount: '$14.9k', status: 'Paid', tone: 'ok' },
  { name: 'Parcel & Pine', amount: '$11.3k', status: 'Pending', tone: 'idle' },
  { name: 'Northfield', amount: '$9.7k', status: 'Review', tone: 'warn' },
];

function T({ children, className = '' }) {
  return <span className={`t ${className}`}>{children}</span>;
}

export default function MockApp({ variant, picked = false }) {
  return (
    <div className={`mk mk-${variant}`} aria-hidden="true">
      <aside className="mk-rail">
        <i className="mk-logo-mark" />
        {RAIL.map(index => (
          <div key={index} className="mk-rail-item" data-active={index === 1 || undefined}>
            <i className="mk-ico" />
          </div>
        ))}
      </aside>

      <div className="mk-main">
        <header className="mk-top">
          <T className="mk-crumb">Northwind payments</T>
          <div className="mk-top-right">
            <span className="mk-select">
              <T>Last 12 weeks</T>
              <i className="mk-ico" />
            </span>
            <span className="mk-seg">
              <span data-active><T>Overview</T></span>
              <span><T>Reports</T></span>
            </span>
          </div>
        </header>

        <div className="mk-body">
          <h2 className="mk-title">
            <T>Volume is up 12.4% this quarter.</T>
            <br />
            <span className="mk-hl"><T>Refunds need a look.</T></span>
          </h2>
          <T className="mk-meta">Updated 09:00 UTC · 3 metrics</T>

          <div className="mk-stats">
            {STATS.map(stat => (
              <div key={stat.label} className="mk-stat">
                <T className="mk-label">{stat.label}</T>
                <div className="mk-stat-row">
                  <T className="mk-value">{stat.value}</T>
                  <span className="mk-tag" data-tone={stat.tone}><T>{stat.delta}</T></span>
                </div>
              </div>
            ))}
          </div>

          <div className="mk-row">
            <div className={`mk-card mk-chart${picked ? ' mk-color mk-picked' : ''}`} data-target="chart">
              <div className="mk-card-head">
                <T className="mk-label">Revenue · last 12 weeks</T>
                <span className="mk-tag" data-tone="idle"><T>Weekly</T></span>
              </div>
              <div className="mk-bars">
                {BARS.map((height, index) => (
                  <i key={index} className="mk-bar" style={{ height: `${height}%` }} data-alt={index % 3 === 2 || undefined} />
                ))}
                <svg className="mk-line" viewBox="0 0 120 60" preserveAspectRatio="none">
                  <path d="M2 48 C 14 44, 20 30, 32 34 S 52 22, 62 26 S 84 12, 96 14 S 112 4, 118 6" />
                </svg>
              </div>
            </div>

            <div className="mk-card mk-list">
              <div className="mk-card-head">
                <T className="mk-label">Top customers</T>
              </div>
              {CUSTOMERS.map(customer => (
                <div key={customer.name} className="mk-cust">
                  <span className="mk-tile"><i className="mk-ico" /></span>
                  <T className="mk-name">{customer.name}</T>
                  <T className="mk-chip">{customer.amount}</T>
                  <span className="mk-tag" data-tone={customer.tone}><T>{customer.status}</T></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
