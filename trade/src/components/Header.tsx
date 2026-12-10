import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Bell, ChevronDown, LogOut, Star, 
  TrendingUp, TrendingDown, Loader2, Menu 
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../style/Header.css';
import { logoutFromBackend } from '../user/Authentication/authUtils';
import { API_BASE_URL } from '../config/api';
import { marketFetch } from '../user/InternalMarket/marketApi';

interface HeaderProps {
  placeholder?: string;
  onToggleSidebar?: () => void;
  userSubtitle?: string;  
}

interface WatchlistCompany {
  companyId: number;
  companyName: string;
  symbol: string;
  currentPrice?: number;
  priceChangePercentage?: number;
  isPositive?: boolean;
}

const getBadgeText = (symbol?: string, companyName?: string): string => {
  const source = (symbol || companyName || '').trim();
  const lettersOnly = source.replace(/[^a-zA-Z]/g, '');

  if (lettersOnly.length > 0) {
    return lettersOnly.slice(0, 2).toUpperCase();
  }

  return source.slice(0, 2).toUpperCase() || 'CO';
};

const Header: React.FC<HeaderProps> = ({ 
  onToggleSidebar,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleToggle = () => {
    if (onToggleSidebar) {
      onToggleSidebar();
    }
    window.dispatchEvent(new CustomEvent('toggleSidebar'));
  };

  const [showDropdown, setShowDropdown] = useState(false);
  const [showWatchlist, setShowWatchlist] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [watchlistItems, setWatchlistItems] = useState<WatchlistCompany[]>([]);
  const [watchlistLoading, setWatchlistLoading] = useState<boolean>(false);

  const watchlistRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const isAdminPath = location.pathname.startsWith('/compliance') || 
                      location.pathname.startsWith('/parent') || 
                      location.pathname.startsWith('/subsidiaries') || 
                      location.pathname.startsWith('/share-capital') || 
                      location.pathname.startsWith('/shareholders') || 
                      location.pathname.startsWith('/group-holdings') || 
                      location.pathname.startsWith('/market-activity') || 
                      location.pathname.startsWith('/trade-monitoring');

  const isAdmin = localStorage.getItem('isAdmin') === 'true' || isAdminPath;
  const userName = isAdmin ? 'Admin User' : (localStorage.getItem('userName') || 'Sairam Vempati');

  // Compute dynamic initials from user's name
  const getInitials = (name: string): string => {
    if (!name) return 'U';
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return 'U';
    if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase();
    }
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  };

  const userInitials = isAdmin ? 'AD' : getInitials(userName);
  const rawUserId = isAdmin ? 'Subsidiary Administration' : (localStorage.getItem('userId') || 'Member ID: ATG10027');
  const userId = isAdmin
    ? rawUserId
    : rawUserId.replace(/\bATG(\d+)\b/i, (_, digits: string) => `ATG${digits.padStart(5, '0')}`);

  // Load real unread notifications count from backend API
  const loadUnreadCount = useCallback(async () => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
      if (!token) {
        setUnreadCount(0);
        return;
      }
      const res = await fetch(`${API_BASE_URL}/notifications/member?category=All`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const body = await res.json();
        const data = body.data || body;
        const count = typeof data?.unreadCount === 'number'
          ? data.unreadCount
          : (Array.isArray(data?.items) ? data.items.filter((i: any) => i.unread).length : 0);
        setUnreadCount(count);
      } else {
        setUnreadCount(0);
      }
    } catch (err) {
      console.warn('Failed to load notification count in header:', err);
      setUnreadCount(0);
    }
  }, []);

  // Load user watchlisted companies from local storage and backend API
  const loadWatchlistData = useCallback(async () => {
    try {
      setWatchlistLoading(true);
      const token = localStorage.getItem('token') || localStorage.getItem('accessToken');

      // 1. Read cached IDs from localStorage
      let cachedIds: number[] = [];
      try {
        const raw = localStorage.getItem('user_watchlist_ids');
        if (raw) cachedIds = JSON.parse(raw);
      } catch {}

      // 2. Fetch companies list & backend watchlist with auth headers and auto token refresh
      const [compRes, watchRes] = await Promise.allSettled([
        marketFetch('/market/companies').then(r => r.ok ? r.json() : null),
        token 
          ? marketFetch('/market/watchlist').then(r => r.ok ? r.json() : null)
          : Promise.resolve(null)
      ]);

      let allCompaniesList: any[] = [];
      if (compRes.status === 'fulfilled' && compRes.value) {
        const body = compRes.value;
        allCompaniesList = Array.isArray(body) ? body : (body.data || body.content || []);
      }

      const idSet = new Set<number>(cachedIds);
      if (watchRes.status === 'fulfilled' && watchRes.value) {
        const body = watchRes.value;
        const list = Array.isArray(body) ? body : (body.data || body.content || []);
        if (Array.isArray(list)) {
          list.forEach((item: any) => {
            const id = typeof item === 'number' ? item : (item.companyId || item.company?.companyId || item.id);
            if (id) idSet.add(Number(id));
          });
          try {
            localStorage.setItem('user_watchlist_ids', JSON.stringify(Array.from(idSet)));
          } catch {}
        }
      }

      // Map IDs to full company info
      if (allCompaniesList.length > 0 && idSet.size > 0) {
        const matched = allCompaniesList
          .filter(c => idSet.has(c.companyId))
          .map(c => ({
            companyId: c.companyId,
            companyName: c.companyName,
            symbol: c.symbol,
            currentPrice: c.currentPrice,
            priceChangePercentage: c.priceChangePercentage ?? 0,
            isPositive: (c.priceChangePercentage ?? 0) >= 0
          }));
        setWatchlistItems(matched);
      } else if (idSet.size === 0) {
        setWatchlistItems([]);
      }
    } catch (err) {
      console.warn('Failed to load watchlist in header:', err);
    } finally {
      setWatchlistLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUnreadCount();
    loadWatchlistData();

    // Listen for watchlist and notification updates from other components
    const handleWatchlistUpdate = () => {
      loadWatchlistData();
    };
    const handleNotificationUpdate = () => {
      loadUnreadCount();
    };
    window.addEventListener('watchlistUpdated', handleWatchlistUpdate);
    window.addEventListener('notificationsUpdated', handleNotificationUpdate);

    // Click outside handler for dropdowns
    const handleClickOutside = (e: MouseEvent) => {
      if (watchlistRef.current && !watchlistRef.current.contains(e.target as Node)) {
        setShowWatchlist(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('watchlistUpdated', handleWatchlistUpdate);
      window.removeEventListener('notificationsUpdated', handleNotificationUpdate);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [loadUnreadCount, loadWatchlistData]);

  // Navigate to Company Details overview when clicking a watchlisted company
  const handleCompanyClick = (c: WatchlistCompany) => {
    setShowWatchlist(false);
    navigate('/company-details', {
      state: {
        companyId: c.companyId,
        symbol: c.symbol,
        activeTab: 'Overview'
      }
    });
  };

  const handleLogout = async () => {
    await logoutFromBackend();
    navigate('/login');
  };

  return (
    <header className="app-header">
      <div className="header-left-group">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={handleToggle}
          aria-label="Toggle navigation menu"
          title="Toggle navigation menu"
        >
          <Menu size={22} color="#0F172A" />
        </button>
      </div>
      <div className="header-actions">
        {/* Real Notification Bell */}
        <div 
          className="icon-with-badge" 
          onClick={() => navigate('/notifications')} 
          style={{ cursor: 'pointer', position: 'relative' }}
          title="Notifications"
        >
          <Bell size={20} color="#475569" />
          {unreadCount > 0 && (
            <span className="badge" style={{ border: '2px solid white', backgroundColor: '#ef4444' }}>
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </div>

        {/* Watchlist Star Icon next to Bell with Interactive Dropdown */}
        <div 
          ref={watchlistRef}
          style={{ position: 'relative' }}
        >
          <div
            className="icon-with-badge"
            onClick={() => setShowWatchlist(!showWatchlist)}
            style={{ 
              cursor: 'pointer', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              padding: '4px',
              borderRadius: '6px',
              backgroundColor: showWatchlist ? '#EEF2FF' : 'transparent',
              transition: 'background-color 0.2s'
            }}
            title="My Watchlist"
          >
            <Star 
              size={20} 
              color={watchlistItems.length > 0 ? '#F59E0B' : '#475569'} 
              fill={watchlistItems.length > 0 ? '#F59E0B' : 'none'} 
            />
            {watchlistItems.length > 0 && (
              <span className="badge" style={{ border: '2px solid white', backgroundColor: '#3B82F6' }}>
                {watchlistItems.length}
              </span>
            )}
          </div>

          {/* Watchlist Dropdown Menu */}
          {showWatchlist && (
            <div className="header-watchlist-dropdown" onClick={(e) => e.stopPropagation()}>
              <div className="hw-header">
                <h4>
                  <Star size={15} color="#F59E0B" fill="#F59E0B" /> My Watchlist
                </h4>
                <span className="hw-count">{watchlistItems.length} Companies</span>
              </div>

              <div className="hw-list">
                {watchlistLoading && watchlistItems.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <Loader2 size={16} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                    <span style={{ fontSize: '12px' }}>Loading watchlist...</span>
                  </div>
                ) : watchlistItems.length === 0 ? (
                  <div className="hw-empty">
                    <Star size={24} color="#94A3B8" style={{ margin: '0 auto' }} />
                    <p style={{ fontWeight: 600, color: '#334155' }}>Your watchlist is empty</p>
                    <p style={{ color: '#94A3B8', fontSize: '11px' }}>Star companies in Internal Market to trade them quickly here.</p>
                  </div>
                ) : (
                  watchlistItems.map((c) => (
                    <div 
                      key={c.companyId} 
                      className="hw-item" 
                      onClick={() => handleCompanyClick(c)}
                      title={`Open ${c.companyName} (${c.symbol}) to view overview & trade`}
                    >
                      <div className="hw-item-left">
                        <div className="hw-badge" title={`${c.companyName} (${c.symbol})`}>
                          {getBadgeText(c.symbol, c.companyName)}
                        </div>
                        <div className="hw-info">
                          <span className="hw-name">{c.companyName}</span>
                          <span className="hw-symbol">{c.symbol}</span>
                        </div>
                      </div>
                      <div className="hw-item-right">
                        <span className="hw-price">
                          ₹ {typeof c.currentPrice === 'number' ? c.currentPrice.toFixed(2) : '0.00'}
                        </span>
                        <span className={`hw-change ${c.isPositive ? 'positive' : 'negative'}`} style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                          {c.isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                          {c.isPositive ? '+' : ''}{(c.priceChangePercentage || 0).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="hw-footer">
                <span 
                  className="hw-footer-link" 
                  onClick={() => {
                    setShowWatchlist(false);
                    navigate('/group-companies');
                  }}
                >
                  Explore All Companies →
                </span>
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div 
          ref={profileRef}
          className="user-profile" 
          onClick={() => setShowDropdown(!showDropdown)} 
          style={{ position: 'relative', cursor: 'pointer' }}
        >
          <div className="avatar" style={{ backgroundColor: isAdmin ? '#dbeafe' : '#0F172A', color: isAdmin ? '#1d4ed8' : '#ffffff' }}>{userInitials}</div>
          <div className="user-info">
            <span className="user-name">{userName}</span>
            <span className="user-id">{userId}</span>
          </div>
          <ChevronDown size={16} color="#64748B" />

          {showDropdown && (
            <div 
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '8px',
                backgroundColor: '#ffffff',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                borderRadius: '8px',
                padding: '8px',
                minWidth: '160px',
                zIndex: 100,
                border: '1px solid #e2e8f0'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                onClick={handleLogout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  color: '#ef4444',
                  fontSize: '13px',
                  fontWeight: 600,
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fef2f2')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <LogOut size={16} />
                <span>Logout</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;