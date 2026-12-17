// A made-up product screen for the hero demo. It is rendered twice, once in
// full color and once as a wireframe, and the two are stacked. `picked` brings
// the revenue chart back to color inside the wireframe copy, like a pick does
// in the real tool. Real text is used everywhere so line lengths are honest;
// the wireframe palette just turns text into blocks (see heroDemo.css).

const NAV = ['Home', 'Payments', 'Customers', 'Products', 'Reports'];

const STATS = [
  { label: 'Gross volume', value: '$128,430', delta: '+12.4%', up: true },
  { label: 'New customers', value: '1,284', delta: '+4.1%', up: true },
  { label: 'Refunds', value: '$2,106', delta: '-0.8%', up: false },
];

const BARS = [38, 52, 44, 66, 58, 74, 62, 86, 70, 94, 80, 100];

const CUSTOMERS = [
  { name: 'Acme Co.', amount: '$18.2k' },
  { name: 'Lumen Labs', amount: '$14.9k' },
  { name: 'Parcel & Pine', amount: '$11.3k' },
  { name: 'Northfield', amount: '$9.7k' },
];

function T({ children, className = '' }) {
  return <span className={`t ${className}`}>{children}</span>;
}

export default function MockApp({ variant, picked = false }) {
  return (
    <div className={`mk mk-${variant}`} aria-hidden="true">
      <aside className="mk-side">
        <div className="mk-logo">
          <i className="mk-logo-mark" />
          <T>Northwind</T>
        </div>
        {NAV.map((label, index) => (
          <div key={label} className="mk-nav" data-active={index === 1 || undefined}>
            <i className="mk-ico" />
            <T>{label}</T>
          </div>
        ))}
      </aside>

      <div className="mk-main">
        <header className="mk-top">
          <div className="mk-search">
            <i className="mk-ico" />
            <T>Search payments</T>
          </div>
          <i className="mk-avatar" />
        </header>

        <div className="mk-title">
          <T>Overview</T>
        </div>

        <div className="mk-stats">
          {STATS.map(stat => (
            <div key={stat.label} className="mk-card mk-stat">
              <T className="mk-label">{stat.label}</T>
              <T className="mk-value">{stat.value}</T>
              <span className="mk-pill" data-up={stat.up || undefined}>
                <T>{stat.delta}</T>
              </span>
            </div>
          ))}
        </div>

        <div className="mk-row">
          <div className={`mk-card mk-chart${picked ? ' mk-color mk-picked' : ''}`} data-target="chart">
            <div className="mk-chart-head">
              <T className="mk-label">Revenue, last 12 weeks</T>
              <span className="mk-chip"><T>Weekly</T></span>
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

          <div className="mk-card mk-side-card">
            <T className="mk-label">Top customers</T>
            {CUSTOMERS.map((customer, index) => (
              <div key={customer.name} className="mk-cust">
                <i className="mk-cust-av" data-i={index} />
                <T>{customer.name}</T>
                <T className="mk-amt">{customer.amount}</T>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
