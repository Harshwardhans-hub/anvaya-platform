import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import api from '../services/api';

const CaptchaBox = ({ value, onTokenChange, onAnswerChange, refreshSignal = 0, disabled = false, error }) => {
  const [svg, setSvg] = useState('');
  const [loading, setLoading] = useState(false);

  const loadCaptcha = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/captcha');
      if (res.data?.success) {
        setSvg(res.data.data.svg);
        onTokenChange(res.data.data.captchaToken);
        onAnswerChange('');
      }
    } catch {
      setSvg('');
    } finally {
      setLoading(false);
    }
  }, [onTokenChange, onAnswerChange]);

  useEffect(() => {
    loadCaptcha();
  }, [loadCaptcha, refreshSignal]);

  return (
    <div className="form-group">
      <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <ShieldCheck size={15} color="#1D4ED8" />
        <span>Security Verification (CAPTCHA)</span>
      </label>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          flexWrap: 'wrap',
          padding: '0.6rem 0.75rem',
          backgroundColor: '#F8FAFC',
          border: `1.5px solid ${error ? '#EF4444' : '#E2E8F0'}`,
          borderRadius: '10px',
        }}
      >
        {svg ? (
          <img
            src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`}
            alt="CAPTCHA challenge"
            style={{
              height: '46px',
              width: '165px',
              borderRadius: '8px',
              border: '1px solid #DBEAFE',
              userSelect: 'none',
            }}
          />
        ) : (
          <div
            style={{
              height: '46px',
              width: '165px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.8rem',
              color: '#64748B',
              background: '#EFF6FF',
              borderRadius: '8px',
            }}
          >
            {loading ? 'Loading...' : 'Unavailable'}
          </div>
        )}

        <button
          type="button"
          onClick={loadCaptcha}
          disabled={loading || disabled}
          title="Refresh CAPTCHA"
          aria-label="Refresh CAPTCHA"
          style={{
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '8px',
            padding: '0.55rem',
            cursor: 'pointer',
            color: '#1D4ED8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <RefreshCw size={17} className={loading ? 'spinner' : ''} />
        </button>

        <input
          type="text"
          className="form-input"
          placeholder="Type code"
          aria-label="Enter CAPTCHA code"
          maxLength={6}
          value={value}
          onChange={(e) => onAnswerChange(e.target.value.toUpperCase())}
          disabled={disabled}
          style={{ flex: '1 1 120px', letterSpacing: '0.12em', fontWeight: 700 }}
        />
      </div>

      {error && <span className="form-error">{error}</span>}
    </div>
  );
};

export default CaptchaBox;
