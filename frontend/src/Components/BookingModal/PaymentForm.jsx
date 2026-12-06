import { useState } from 'react';
import BookingIcons from './BookingIcons.jsx';

function PaymentField({ id, label, focused, error, children }) {
  return (
    <div className={`bm-field ${focused === id ? 'focused' : ''} ${error ? 'has-error' : ''}`}>
      <label className="bm-field-label">{label}</label>
      {children}
      {error && <span className="bm-field-error">{error}</span>}
    </div>
  );
}

export default function PaymentForm({ onSubmit, loading, serverError, amount }) {
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvc: '' });
  const [errs, setErrs] = useState({});
  const [focused, setFocused] = useState('');

  const fmt = {
    number: v => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(),
    expiry: v => {
      const c = v.replace(/\D/g, '').slice(0, 4);
      return c.length > 2 ? c.slice(0, 2) + '/' + c.slice(2) : c;
    },
    cvc: v => v.replace(/\D/g, '').slice(0, 4),
  };

  const validate = () => {
    const e = {};
    if (!card.name.trim()) e.name = 'Cardholder name is required';
    const num = card.number.replace(/\s/g, '');
    if (num.length < 16) e.number = 'Enter a valid 16-digit card number';
    if (!card.expiry.match(/^\d{2}\/\d{2}$/)) {
      e.expiry = 'Format: MM/YY';
    } else {
      const [m, y] = card.expiry.split('/');
      if (new Date(2000 + parseInt(y), parseInt(m) - 1) < new Date()) e.expiry = 'Card has expired';
    }
    if (card.cvc.length < 3) e.cvc = 'Enter valid CVC';
    return e;
  };

  const handleSubmit = e => {
    e.preventDefault();
    const v = validate();
    setErrs(v);
    if (!Object.keys(v).length) onSubmit(card);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="bm-card-brands">
        <svg width="44" height="28" viewBox="0 0 44 28" className="bm-brand-logo">
          <rect width="44" height="28" rx="4" fill="#1A1F71"/>
          <text x="7" y="20" fontSize="12" fontWeight="700" fill="white" fontFamily="Arial">VISA</text>
        </svg>
        <svg width="44" height="28" viewBox="0 0 44 28" className="bm-brand-logo">
          <rect width="44" height="28" rx="4" fill="white" stroke="#e2e8f0"/>
          <circle cx="17" cy="14" r="8" fill="#EB001B"/>
          <circle cx="27" cy="14" r="8" fill="#F79E1B"/>
          <path d="M22 7.5a8 8 0 000 13 8 8 0 000-13z" fill="#FF5F00"/>
        </svg>
        <svg width="44" height="28" viewBox="0 0 44 28" className="bm-brand-logo">
          <rect width="44" height="28" rx="4" fill="#2E77BC"/>
          <text x="4" y="19" fontSize="9" fontWeight="700" fill="white" fontFamily="Arial">AMEX</text>
        </svg>
        <svg width="44" height="28" viewBox="0 0 44 28" className="bm-brand-logo">
          <rect width="44" height="28" rx="4" fill="white" stroke="#e2e8f0"/>
          <circle cx="17" cy="14" r="8" fill="#6F6F6F"/>
          <circle cx="27" cy="14" r="8" fill="#ED0006" opacity="0.85"/>
        </svg>
        <div className="bm-stripe-badge">
          <BookingIcons.Lock /> Powered by <strong>Stripe</strong>
        </div>
      </div>

      {serverError && (
        <div className="bm-payment-error">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          {serverError}
        </div>
      )}

      <PaymentField id="name" label="Cardholder Name" focused={focused} error={errs.name}>
        <input
          className="bm-input"
          placeholder="John Smith"
          value={card.name}
          onFocus={() => setFocused('name')}
          onBlur={() => setFocused('')}
          onChange={e => { setCard(p => ({ ...p, name: e.target.value })); setErrs(p => ({ ...p, name: '' })); }}
        />
      </PaymentField>

      <PaymentField id="number" label="Card Number" focused={focused} error={errs.number}>
        <div className="bm-input-wrapper">
          <input
            className="bm-input"
            placeholder="1234 5678 9012 3456"
            value={card.number}
            maxLength={19}
            onFocus={() => setFocused('number')}
            onBlur={() => setFocused('')}
            onChange={e => { setCard(p => ({ ...p, number: fmt.number(e.target.value) })); setErrs(p => ({ ...p, number: '' })); }}
          />
          <div className="bm-input-icon"><BookingIcons.Card /></div>
        </div>
      </PaymentField>

      <div className="bm-field-row">
        <PaymentField id="expiry" label="Expiry Date" focused={focused} error={errs.expiry}>
          <input
            className="bm-input"
            placeholder="MM / YY"
            value={card.expiry}
            maxLength={5}
            onFocus={() => setFocused('expiry')}
            onBlur={() => setFocused('')}
            onChange={e => { setCard(p => ({ ...p, expiry: fmt.expiry(e.target.value) })); setErrs(p => ({ ...p, expiry: '' })); }}
          />
        </PaymentField>
        <PaymentField id="cvc" label="Security Code (CVC)" focused={focused} error={errs.cvc}>
          <div className="bm-input-wrapper">
            <input
              className="bm-input"
              placeholder="• • •"
              value={card.cvc}
              maxLength={4}
              type="password"
              onFocus={() => setFocused('cvc')}
              onBlur={() => setFocused('')}
              onChange={e => { setCard(p => ({ ...p, cvc: fmt.cvc(e.target.value) })); setErrs(p => ({ ...p, cvc: '' })); }}
            />
            <div className="bm-input-icon" title="3 digits on the back of your card">
              <svg width="18" height="14" viewBox="0 0 32 22" fill="none">
                <rect width="32" height="22" rx="3" fill="#cbd5e1"/>
                <rect y="5" width="32" height="5" fill="#64748b"/>
                <rect x="18" y="13" width="10" height="4" rx="1" fill="white"/>
                <text x="19" y="17" fontSize="4" fill="#64748b" fontFamily="monospace">CVV</text>
              </svg>
            </div>
          </div>
        </PaymentField>
      </div>

      <button type="submit" className="bm-pay-btn" disabled={loading}>
        {loading ? (
          <><div className="bm-spinner" /> Processing secure payment...</>
        ) : (
          <><BookingIcons.Lock /> Pay {amount > 0 ? `£${amount.toLocaleString('en-GB')}` : 'Now'} Securely</>
        )}
      </button>

      <div className="bm-security-row">
        <span><BookingIcons.Lock /> 256-bit TLS encryption</span>
        <span>🛡️ PCI DSS Level 1</span>
        <span>✅ ATOL Protected</span>
      </div>
    </form>
  );
}
