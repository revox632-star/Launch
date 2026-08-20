export interface ServiceItem {
  id: string;
  title: string;
  category: string;
  description: string;
  iconName: string;
  features?: string[];
  technologies?: string[];
  gradient?: string;
  active?: boolean;
  displayOrder?: number;
  requestCount?: number;
  createdAt?: any;
  updatedAt?: any;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  client: string;
  image: string;
  websiteUrl?: string;
  videoUrl?: string;
  metrics?: string;
  description: string;
  challenge?: string;
  solution?: string;
  results?: string;
  technologies?: string[];
  tags?: string[];
  deliverables?: string[];
  published?: boolean;
  displayOrder?: number;
  createdAt?: any;
}

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar: string;
  rating: number;
  comment: string;
  serviceUsed: string;
  published?: boolean;
  createdAt?: any;
}

export interface PartnerItem {
  id: string;
  name: string;
  tier?: string;
  logoUrl?: string;
  websiteUrl?: string;
  description?: string;
  active?: boolean;
  displayOrder?: number;
}

export interface ClientItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  status: 'active' | 'inactive' | 'vip' | 'lead_converted';
  services: string[];
  notes?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface AgencyProject {
  id: string;
  projectName: string;
  clientName: string;
  clientId?: string;
  service: string;
  description?: string;
  assignedTeam?: string[];
  status: 'planning' | 'in_progress' | 'review' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  startDate?: string;
  deadline?: string;
  budget?: string;
  progress: number; // 0 - 100
  notes?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface AuditLogItem {
  id: string;
  userEmail: string;
  action: string;
  details: string;
  timestamp: any;
  category: 'auth' | 'lead' | 'client' | 'project' | 'service' | 'showcase' | 'team' | 'settings' | 'user';
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  phoneVerified?: boolean;
  photoURL?: string;
  provider: 'password' | 'google' | 'phone';
  role: 'user' | 'admin' | 'editor' | 'leads_manager';
  status: 'active' | 'suspended';
  createdAt: any;
  updatedAt: any;
  lastLoginAt: any;
}

export interface SEOConfig {
  siteTitle: string;
  metaDescription: string;
  keywords: string[];
  ogImage?: string;
  canonicalUrl?: string;
  twitterHandle?: string;
  enableIndexing: boolean;
}

export interface ConsultationFormData {
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  serviceInterest: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
}

