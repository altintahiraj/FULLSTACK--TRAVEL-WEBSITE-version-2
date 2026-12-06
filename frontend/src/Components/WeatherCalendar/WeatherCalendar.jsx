import React from 'react';
import { getWeatherProfile, MONTHS } from '../../utils/weatherCalendar';
import './WeatherCalendar.css';

function scoreToColor(score) {
  const r = Math.round(255 - (score - 1) * 20);
  const g = Math.round(80 + (score - 1) * 18);
  return `rgb(${r}, ${g}, 80)`;
}

export default function WeatherCalendar({ continent }) {
  const profile = getWeatherProfile(continent);

  return (
    <div className="wc">
      <p className="wc__title">Best Time to Visit</p>
      <div className="wc__grid">
        {MONTHS.map((month, i) => {
          const score = profile.scores[i];
          const height = Math.round((score / 10) * 56) + 4;
          return (
            <div key={month} className="wc__month">
              <div className="wc__month-bar-wrap">
                <div
                  className="wc__month-bar"
                  style={{ height: `${height}px`, background: scoreToColor(score) }}
                  title={`${month}: ${score}/10`}
                />
              </div>
              <span className="wc__month-label">{month}</span>
              <span className="wc__month-temp">{profile.tempHigh[i]}°</span>
            </div>
          );
        })}
      </div>
      <p className="wc__best">
        Best months: <strong>{profile.best.join(', ')}</strong>
      </p>
    </div>
  );
}
