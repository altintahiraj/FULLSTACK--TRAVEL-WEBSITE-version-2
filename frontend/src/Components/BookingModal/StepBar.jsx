import React from 'react';

export default function StepBar({ step }) {
  const steps = [
    { label: 'Trip Details' },
    { label: 'Review' },
    { label: 'Payment' },
  ];

  return (
    <div className="bm-stepbar">
      {steps.map((s, i) => (
        <React.Fragment key={s.label}>
          <div className={`bm-step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
            <div className="bm-step-circle">
              {i < step ? '✓' : <span>{i + 1}</span>}
            </div>
            <span className="bm-step-label">{s.label}</span>
          </div>
          {i < 2 && <div className={`bm-step-line ${i < step ? 'done' : ''}`} />}
        </React.Fragment>
      ))}
    </div>
  );
}
