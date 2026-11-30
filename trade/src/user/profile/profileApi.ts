import { fetchPortfolioJson, downloadPortfolioCsv } from '../portfolio/portfolioApi';

export interface ProfileHeroSummary {
  memberId: string;
  fullName: string;
  memberBadge: string;
  email: string;
  mobileNumber: string;
  companyName: string;
  designation: string;
  industry: string;
  memberSince: string;
  avatarInitials: string;
}

export interface PersonalInfoDto {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  panNumber: string;
  aadhaarNumber: string;
  aadhaarStatus: string;
  occupation: string;
  companyName?: string;
  linkedInProfile?: string;
}

export interface OrganizationInfoDto {
  companyName: string;
  industry: string;
  companyType: string;
  designation?: string;
  incorporationDate?: string;
  gstNumber?: string;
  tanNumber?: string;
  companyPan: string;
  registrationNumber: string;
  companyAddress: string;
  website: string;
  logoUrl?: string | null;
}

export interface ContactInfoDto {
  emailAddress: string;
  emailStatus: string;
  mobileNumber: string;
  mobileStatus: string;
  alternateMobile: string;
  alternateEmail: string;
}

export interface ProfessionalDetailsDto {
  yearsOfExperience: string;
  areaOfExpertise: string;
  interestedSectors: string[];
  investmentRange: string;
  investmentPurpose: string;
}

export interface AddressInfoDto {
  currentAddress: string;
}

export interface AdditionalInfoDto {
  languageKnown: string[];
  howDidYouHearAboutUs: string;
  profileVisibility: string;
}

export interface MemberProfileDto extends ProfileHeroSummary {
  profileCompletion: number;
  personalInfo: PersonalInfoDto;
  organizationInfo: OrganizationInfoDto;
  contactInfo: ContactInfoDto;
  professionalDetails: ProfessionalDetailsDto;
  addressInfo: AddressInfoDto;
  additionalInfo: AdditionalInfoDto;
}

export interface KycDocumentItemDto {
  id: number;
  title: string;
  description: string;
  documentType: string;
  documentNumber: string;
  uploadedOn: string;
  status: string;
  fileUrl?: string | null;
  canUpload: boolean;
}

export interface VerificationHistoryLogDto {
  title: string;
  timestamp: string;
  actor: string;
  status: string;
}

export interface KycVerificationPageDto extends ProfileHeroSummary {
  activeStep: number;
  stepperSteps: string[];
  completionPercentage: number;
  verifiedCount: number;
  underReviewCount: number;
  notVerifiedCount: number;
  notRequiredCount: number;
  statusAlertTitle: string;
  statusAlertMessage: string;
  importantNotes: string[];
  documents: KycDocumentItemDto[];
  verificationHistory: VerificationHistoryLogDto[];
}

export interface BankAccountItemDto {
  id: number;
  bankName: string;
  bankLogo: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  isPrimary: boolean;
  status: string;
  addedOn: string;
}

export interface BankAccountsPageDto extends ProfileHeroSummary {
  bankAccounts: BankAccountItemDto[];
  accountGuidelines: string[];
  settlementInfo: string;
}

export interface TwoFactorSettingsDto {
  isEnabled: boolean;
  authenticatorAppStatus: string;
  authenticatorAppEnabled: boolean;
  smsPhoneNumber: string;
  smsVerificationEnabled: boolean;
  backupCodesCount: number;
}

export interface ActiveSessionDto {
  sessionId: string;
  device: string;
  location: string;
  ipAddress: string;
  isCurrentSession: boolean;
}

export interface SecurityPreferencesDto {
  emailNotificationsForNewLogin: boolean;
  loginAlertsForUnknownDevices: boolean;
  require2faForAllLogins: boolean;
  autoLogoutForInactiveSessions: boolean;
}

export interface LoginHistoryItemDto {
  dateTime: string;
  device: string;
  location: string;
  ipAddress: string;
  status: string;
}

export interface SecurityOverviewDto extends ProfileHeroSummary {
  maskedPassword: string;
  passwordLastChanged: string;
  twoFactor: TwoFactorSettingsDto;
  activeSessions: ActiveSessionDto[];
  securityPreferences: SecurityPreferencesDto;
  loginHistory: LoginHistoryItemDto[];
}

export interface DeviceItemDto {
  id: string;
  name: string;
  deviceType: string;
  osBrowser: string;
  location: string;
  ipAddress: string;
  status: string;
  isCurrentDevice: boolean;
  lastActive?: string;
  canRevoke: boolean;
}

export interface ActiveDevicesPageDto extends ProfileHeroSummary {
  devices: DeviceItemDto[];
  activeDevicesCount: number;
  maxDevicesLimit: number;
  securityTips: string[];
  recentActivity: LoginHistoryItemDto[];
}

export interface NotificationItemDto {
  id: string;
  title: string;
  message: string;
  type: string;
  timeAgo: string;
  isUnread: boolean;
  iconTheme: string;
}

export interface NotificationPreferencesDto {
  tradeNotifications: boolean;
  negotiationMessages: boolean;
  settlementUpdates: boolean;
  kycCompliance: boolean;
  memberRequests: boolean;
  systemUpdates: boolean;
  securityAlerts: boolean;
  marketingCommunications: boolean;
}

export interface NotificationChannelsDto {
  inApp: boolean;
  email: boolean;
  sms: boolean;
}

export interface ProfileNotificationsPageDto extends ProfileHeroSummary {
  unreadCount: number;
  notifications: NotificationItemDto[];
  preferences: NotificationPreferencesDto;
  channels: NotificationChannelsDto;
}

export interface DocumentRecordDto {
  id: string;
  name: string;
  fileName: string;
  category: string;
  uploadedOn: string;
  expiryDate: string;
  status: string;
  fileUrl?: string;
}

export interface StorageUsageDto {
  usedPercentage: number;
  usedMb: string;
  totalMb: string;
  availableMb: string;
}

export interface ExpiryAlertDto {
  name: string;
  alertText: string;
  expiryDate: string;
  theme: string;
}

export interface DocumentsPageDto extends ProfileHeroSummary {
  documents: DocumentRecordDto[];
  storageUsage: StorageUsageDto;
  documentGuidelines: string[];
  expiryAlerts: ExpiryAlertDto[];
}

export interface GeneralSettingsDto {
  emailAddress: string;
  emailStatus: string;
  mobileNumber: string;
  mobileStatus: string;
  company: string;
  designation: string;
}

export interface PlatformPreferencesDto {
  receiveEmailNotifications: boolean;
  receiveSmsNotifications: boolean;
  marketingCommunications: boolean;
  showPortfolioSummaryOnLogin: boolean;
  autoLogout: string;
}

export interface AppearanceSettingsDto {
  selectedTheme: string;
}

export interface LanguageRegionDto {
  language: string;
  timezone: string;
}

export interface PlatformSettingsPageDto extends ProfileHeroSummary {
  general: GeneralSettingsDto;
  platformPreferences: PlatformPreferencesDto;
  appearance: AppearanceSettingsDto;
  languageRegion: LanguageRegionDto;
}

export const fetchProfileJson = <T>(
  path: string,
  fallbackError: string,
  method: string = 'GET',
  bodyPayload?: unknown
): Promise<T> => fetchPortfolioJson<T>(path, fallbackError, method, bodyPayload);

export const downloadProfileFile = (path: string, fallbackFilename: string): Promise<void> =>
  downloadPortfolioCsv(path, fallbackFilename);

