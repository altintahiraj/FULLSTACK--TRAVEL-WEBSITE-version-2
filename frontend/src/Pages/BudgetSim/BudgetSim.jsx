import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { getImageUrl, get_published_destinations_service } from '../../Services/Destinations';
import './BudgetSim.css';

function parsePrice(raw) {
  if (!raw) return null;
  const num = parseInt(raw.replace(/[^0-9]/g, ''), 10);
  return Number.isNaN(num) ? null : num;
}

function buildBreakdown(budget) {
  return [
    { name: 'Flights', value: Math.round(budget * 0.42), color: '#6366f1' },
    { name: 'Hotel', value: Math.round(budget * 0.3), color: '#0ea5e9' },
    { name: 'Food & Dining', value: Math.round(budget * 0.15), color: '#f59e0b' },
    { name: 'Activities', value: Math.round(budget * 0.08), color: '#10b981' },
    { name: 'Extras', value: Math.round(budget * 0.05), color: '#f87171' },
  ];
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="bs-tooltip">
      <strong>{payload[0].name}</strong>: €{payload[0].value.toLocaleString()}
    </div>
  );
};

export default function BudgetSim() {
  const { t } = useTranslation();
  const [destinations, setDestinations] = useState([]);
  const [budget, setBudget] = useState(1000);
  const [nights, setNights] = useState(5);
  const navigate = useNavigate();

  useEffect(() => {
    get_published_destinations_service()
      .then(res => setDestinations(res.data || []))
      .catch(() => setDestinations([]));
  }, []);

  const filtered = useMemo(() => {
    return destinations.filter(d => {
      const price = parsePrice(d.priceFrom);
      if (!price) return true;

      const withinBudget = price <= budget;
      const nightsMatch = Math.abs(d.nights - nights) <= 3;
      return withinBudget && nightsMatch;
    });
  }, [destinations, budget, nights]);

  const chartData = useMemo(() => buildBreakdown(budget), [budget]);

  return (
    <div className="budget-sim">
      <div className="budget-sim__inner">
        <div className="budget-sim__header">
          <h1>{t('budget.title')}</h1>
          <p>{t('budget.subtitle')}</p>
        </div>

        <div className="budget-sim__controls">
          <div className="bs-slider-group">
            <div className="bs-slider">
              <div className="bs-slider__top">
                <span className="bs-slider__label">Total budget</span>
                <span className="bs-slider__value">€{budget.toLocaleString()}</span>
              </div>
              <input type="range" min={200} max={5000} step={50} value={budget} onChange={e => setBudget(Number(e.target.value))} />
            </div>
            <div className="bs-slider">
              <div className="bs-slider__top">
                <span className="bs-slider__label">Duration</span>
                <span className="bs-slider__value">{nights} nights</span>
              </div>
              <input type="range" min={1} max={21} step={1} value={nights} onChange={e => setNights(Number(e.target.value))} />
            </div>
          </div>
        </div>

        <div className="budget-sim__results">
          <div className="bs-card">
            <h2>Budget Breakdown</h2>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart key={budget}>
                <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} strokeWidth={0}>
                  {chartData.map(entry => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bs-card">
            <h2>
              {filtered.length > 0
                ? `${filtered.length} matching destination${filtered.length > 1 ? 's' : ''}`
                : 'No matches found'}
            </h2>
            {filtered.length === 0 ? (
              <p className="bs-empty">Try increasing your budget or adjusting the duration.</p>
            ) : (
              <div className="bs-dest-list">
                {filtered.map(d => {
                  const img = getImageUrl(d.image);
                  return (
                    <div key={d.id} className="bs-dest-item" onClick={() => navigate(`/destinations/view/${d.id}`)}>
                      {img && <img src={img} alt={d.title} className="bs-dest-img" />}
                      <div className="bs-dest-info">
                        <div className="bs-dest-name">{d.title}</div>
                        <div className="bs-dest-location">{d.location}</div>
                      </div>
                      <span className="bs-dest-price">{d.priceFrom}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
