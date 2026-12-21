import React from 'react';
import { Building2, Mail, Phone, CheckCircle2, Camera } from 'lucide-react';
import type { ProfileHeroSummary } from './profileApi';

interface ProfileHeroCardProps {
  profile: ProfileHeroSummary | null;
  rightSlot?: React.ReactNode;
  showAvatarCamera?: boolean;
  compact?: boolean;
  entityType?: 'personal' | 'organization';
}

const ProfileHeroCard: React.FC<ProfileHeroCardProps> = ({
  profile,
  rightSlot,
  showAvatarCamera = false,
  compact = false,
  entityType = 'personal',
}) => {
  const isOrg = entityType === 'organization';
  const storedUserName = (localStorage.getItem('userName') || '').trim();
  const isGenericIndividual = (val?: string | null) =>
    !val || !val.trim() || val.trim() === '-' || val.trim().toLowerCase() === 'individual investor';

  const fullName = isOrg
    ? (!isGenericIndividual(profile?.companyName)
        ? profile!.companyName.trim()
        : (!isGenericIndividual(profile?.fullName) ? profile!.fullName.trim() : 'Organization'))
    : (!isGenericIndividual(profile?.fullName)
        ? profile!.fullName.trim()
        : (storedUserName || profile?.fullName || 'Individual Investor'));

  const initials = isOrg
    ? (fullName ? fullName.substring(0, 2).toUpperCase() : 'CO')
    : (!isGenericIndividual(profile?.fullName) && profile?.avatarInitials && profile.avatarInitials.toUpperCase() !== 'IN'
        ? profile.avatarInitials
        : (fullName ? fullName.substring(0, 2).toUpperCase() : 'US'));

  const badge = profile?.memberBadge || (isOrg ? 'Organization' : 'Verified Member');
  const email = profile?.email || '-';
  const mobile = profile?.mobileNumber || '-';
  const company = profile?.companyName || '-';
  const industry = profile?.industry || '-';
  const memberId = profile?.memberId || '-';
  const memberSince = profile?.memberSince || '-';

  return (
    <div className="profile-hero-card" style={compact ? { padding: '16px 24px' } : undefined}>
      <div className="hero-left">
        <div
          className="avatar-large"
          style={compact ? { width: '64px', height: '64px', fontSize: '24px' } : undefined}
        >
          {initials}
          {showAvatarCamera && (
            <div className="avatar-edit-btn" title="Profile Avatar">
              <Camera size={14} color="#64748B" />
            </div>
          )}
        </div>
        <div className="user-main-info">
          <h2 style={compact ? { fontSize: '18px' } : undefined}>
            {fullName} <span className="badge-verified">{badge}</span>
          </h2>
          <div className="user-contact-row" style={compact ? { marginTop: '6px' } : undefined}>
            <div className="contact-item">
              <Mail size={14} color="#64748B" />
              <span>{email}</span>
            </div>
            <div className="contact-item">
              <Phone size={14} color="#64748B" />
              <span>{mobile}</span>
            </div>
          </div>
          {isOrg && (
            <div className="user-org-row" style={compact ? { marginTop: '6px' } : undefined}>
              <div className="contact-item">
                <Building2 size={14} color="#1A56DB" />
                <span>{company}</span>
              </div>
              {industry && industry !== '-' && (
                <div className="contact-item">
                  <CheckCircle2 size={14} color="#1A56DB" />
                  <span>{industry}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div
        className={`hero-middle ${!rightSlot ? 'hero-middle-standalone' : ''}`}
      >
        <div className="hm-item">
          <span className="hm-label">Member ID</span>
          <span className="hm-value">{memberId}</span>
        </div>
        <div className="hm-item" style={compact ? { marginTop: '12px' } : undefined}>
          <span className="hm-label">Member Since</span>
          <span className="hm-value">{memberSince}</span>
        </div>
      </div>

      {rightSlot}
    </div>
  );
};

export default ProfileHeroCard;
