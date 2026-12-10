import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import {
  getStoredAccessToken,
  getTradingEligibility,
  syncUserProfile,
} from './authUtils';

export const AuthGuard: React.FC = () => {
  const [authorized, setAuthorized] = useState<boolean>(() => Boolean(getStoredAccessToken()));

  useEffect(() => {
    let active = true;
    const token = getStoredAccessToken();
    if (!token) {
      return;
    }

    syncUserProfile().then(({ unauthorized }) => {
      if (active && unauthorized) {
        setAuthorized(false);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  if (!authorized || !getStoredAccessToken()) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export const AdultTradingGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const [eligibility, setEligibility] = useState(() => getTradingEligibility());
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    syncUserProfile()
      .then(() => {
        if (active) {
          setEligibility(getTradingEligibility());
        }
      })
      .finally(() => {
        if (active) {
          setChecking(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (!eligibility.eligible) {
    return (
      <div
        style={{
          minHeight: '80vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          backgroundColor: '#f8fafc',
        }}
      >
        <div
          style={{
            maxWidth: '520px',
            width: '100%',
            backgroundColor: '#ffffff',
            border: '1px solid #fecaca',
            borderRadius: '16px',
            padding: '2.5rem',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.08)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#fef2f2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem',
            }}
          >
            <ShieldAlert size={32} color="#dc2626" />
          </div>
          <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.4rem', color: '#0f172a', fontWeight: 700 }}>
            Trading Restricted (18+ Age Required)
          </h2>
          <p style={{ margin: '0 0 1.25rem', color: '#475569', fontSize: '0.95rem', lineHeight: 1.6 }}>
            Buying and selling shares is only permitted once you have completed <strong>18 years of age</strong>.
            {eligibility.dob && eligibility.age !== null && (
              <>
                <br />
                Registered DOB: <strong>{eligibility.dob}</strong> (Current age: <strong>{eligibility.age} years</strong>)
              </>
            )}
          </p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              borderRadius: '10px',
              border: 'none',
              backgroundColor: '#1a56db',
              color: '#ffffff',
              fontSize: '0.95rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (checking && !eligibility.dob) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
        Verifying trading eligibility...
      </div>
    );
  }

  return <>{children ?? <Outlet />}</>;
};

export const AdminGuard: React.FC = () => {
  const token = getStoredAccessToken();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};
