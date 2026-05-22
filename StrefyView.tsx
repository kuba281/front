import { FaTree, FaWater, FaCampground, FaCrown, FaUsers, FaCheck } from 'react-icons/fa';
import { useState } from 'react';
import { MOCK_STREFY } from '../data/mockData.ts';

function Stars({ n }: { n: number }) {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{ color: i <= n ? '#f59e0b' : '#ddd' }}>★</span>
      ))}
    </span>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 9 ? '#1a7f37' : score >= 8 ? '#2563eb' : '#d97706';
  return (
    <span className="score-badge" style={{ background: color }}>
      {score.toFixed(1)}
    </span>
  );
}

function getIconForStrefa(nazwa: string) {
  if (nazwa.includes('Leśna')) return <FaTree style={{ color: '#2f855a' }} />;
  if (nazwa.includes('Jeziorna')) return <FaWater style={{ color: '#3b82f6' }} />;
  if (nazwa.includes('Centralna')) return <FaCampground style={{ color: '#8b5cf6' }} />;
  if (nazwa.includes('Premium')) return <FaCrown style={{ color: '#eab308' }} />;
  if (nazwa.includes('Rodzinna')) return <FaUsers style={{ color: '#ec4899' }} />;
  
  return <FaTree style={{ color: '#2f855a' }} />;
}

export function StrefyView({ searchTerm = '' }: { searchTerm?: string }) {
  const [statusFilter, setStatusFilter] = useState('Wszystkie');
  const [sortBy, setSortBy]             = useState('domyslnie');
  const [ulubione, setUlubione]         = useState<number[]>([]);

  let filtered = MOCK_STREFY.filter(s =>
    `${s.nazwa} ${s.opis}`.toLowerCase().includes(searchTerm.toLowerCase())
  );
  if (statusFilter !== 'Wszystkie') filtered = filtered.filter(s => s.status === statusFilter);
  if (sortBy === 'cena-asc')   filtered = [...filtered].sort((a,b) => a.cenaOd - b.cenaOd);
  if (sortBy === 'cena-desc')  filtered = [...filtered].sort((a,b) => b.cenaOd - a.cenaOd);
  if (sortBy === 'ocena')      filtered = [...filtered].sort((a,b) => b.ocena - a.ocena);
  if (sortBy === 'miejsca')    filtered = [...filtered].sort((a,b) => b.wolne - a.wolne);

  const toggleUlubione = (id: number) =>
    setUlubione(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const minCena = Math.min(...filtered.map(s => s.cenaOd));
  const dostepne = MOCK_STREFY.filter(s => s.status === 'Dostępna').length;
  const pelne    = MOCK_STREFY.filter(s => s.status === 'Pełna').length;

  return (
    <div className="view-layout">

      <aside className="filter-panel">
        <div className="filter-section">
          <div className="filter-title">Status</div>
          {[
            { label: 'Wszystkie', count: MOCK_STREFY.length },
            { label: 'Dostępna',  count: dostepne },
            { label: 'Pełna',     count: pelne },
          ].map(opt => (
            <label key={opt.label} className="filter-option">
              <input type="radio" name="status" checked={statusFilter === opt.label}
                onChange={() => setStatusFilter(opt.label)} />
              <span>{opt.label}</span>
              <span className="filter-count">{opt.count}</span>
            </label>
          ))}
        </div>

        <div className="filter-section">
          <div className="filter-title">Sortuj według</div>
          {[
            { val: 'domyslnie', label: 'Domyślnie' },
            { val: 'ocena',     label: 'Najwyżej oceniane' },
            { val: 'cena-asc',  label: 'Cena rosnąco' },
            { val: 'cena-desc', label: 'Cena malejąco' },
            { val: 'miejsca',   label: 'Najwięcej wolnych' },
          ].map(opt => (
            <label key={opt.val} className="filter-option">
              <input type="radio" name="sort" checked={sortBy === opt.val}
                onChange={() => setSortBy(opt.val)} />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>

        <div className="filter-section">
          <div className="filter-title">Liczba miejsc</div>
          {[
            { label: 'Do 8 miejsc',  fn: (s: typeof MOCK_STREFY[0]) => s.miejsca <= 8 },
            { label: '9–15 miejsc',  fn: (s: typeof MOCK_STREFY[0]) => s.miejsca > 8 && s.miejsca <= 15 },
            { label: 'Powyżej 15',   fn: (s: typeof MOCK_STREFY[0]) => s.miejsca > 15 },
          ].map(opt => (
            <label key={opt.label} className="filter-option">
              <input type="checkbox" />
              <span>{opt.label}</span>
              <span className="filter-count">{MOCK_STREFY.filter(opt.fn).length}</span>
            </label>
          ))}
        </div>

        {(statusFilter !== 'Wszystkie' || sortBy !== 'domyslnie') && (
          <button className="filter-clear" onClick={() => { setStatusFilter('Wszystkie'); setSortBy('domyslnie'); }}>
            ✕ Wyczyść filtry
          </button>
        )}
      </aside>

      <div className="listing-main">
        <div className="summary-bar">
          <span>Znaleziono <b>{filtered.length}</b> {filtered.length === 1 ? 'strefę' : 'stref'}</span>
          {filtered.length > 0 && <span>Ceny od <b>{minCena} zł</b> / noc</span>}
        </div>

        <div className="listing-header">
          <h2 className="section-title" style={{ margin: 0 }}>Strefy campingowe</h2>
          <span className="listing-count">{filtered.length} wyników</span>
        </div>

        <div className="listing-grid">
          {filtered.map(s => (
            <div className="listing-card" key={s.id}>

              <div className="listing-img-wrap">
                <img src={s.img} alt={s.nazwa} className="listing-img" />
                {s.tag && <span className="listing-tag">{s.tag}</span>}
                <button
                  className={`heart-btn ${ulubione.includes(s.id) ? 'active' : ''}`}
                  onClick={() => toggleUlubione(s.id)}
                  title="Dodaj do ulubionych"
                >
                  {ulubione.includes(s.id) ? '♥' : '♡'}
                </button>
              </div>

              <div className="listing-body">
                <div className="listing-breadcrumb">Camping › Strefy › {s.nazwa.split('–')[0].trim()}</div>

                <div className="listing-top">
                  <div>
                    <h3 className="listing-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {s.nazwa} {getIconForStrefa(s.nazwa)}
                    </h3>
                    <Stars n={s.gwiazdki} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="listing-badge" style={{ background: 'none', border: 'none', color: '#888', fontSize: '0.78rem' }}>
                      Zobacz {s.liczbaOpinii} opinii
                    </span>
                    <ScoreBadge score={s.ocena} />
                  </div>
                </div>

                <p className="listing-desc">{s.opis}</p>
                <ul className="listing-features">
                  {s.cechy.map((c, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className="feat-dot" style={{ display: 'flex', alignItems: 'center' }}>
                        <FaCheck style={{ color: '#27ae60' }} />
                      </span>
                      {c}
                    </li>
                  ))}
                </ul>
                <div className="listing-meta">
                  <span> {s.miejsca} miejsc łącznie</span>
                  <span style={{ color: s.wolne === 0 ? '#e74c3c' : '#27ae60' }}>
                    ● {s.wolne === 0 ? 'Brak wolnych' : `${s.wolne} wolnych`}
                  </span>
                </div>
              </div>

              <div className="listing-price-box">
                <div className="listing-price-label">Od</div>
                <div className="listing-price">{s.cenaOd} zł<span>/noc</span></div>
                <button
                  className={`listing-btn ${s.status !== 'Dostępna' ? 'disabled' : ''}`}
                  disabled={s.status !== 'Dostępna'}
                >
                  {s.status === 'Dostępna' ? 'Rezerwuj' : 'Niedostępna'}
                </button>
                <div className="listing-avail">
                  {s.wolne > 0 ? ` ${s.wolne} dostępnych` : '✗ Brak miejsc'}
                </div>
              </div>

            </div>
          ))}
          {filtered.length === 0 && (
            <div className="empty-state" style={{ color: '#888' }}>Brak wyników dla podanych filtrów.</div>
          )}
        </div>
      </div>
    </div>
  );
}