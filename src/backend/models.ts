export interface User {
  id: string;
  employee_id: string;
  username: string;
  email: string;
  phone: string;
  full_name: string;
  password_hash: string;
  status: 'ACTIVE' | 'LOCKED' | 'DISABLED';
  organization_id: string;
  failed_login_attempts: number;
  created_at: string;
  last_login_at?: string;
}

export interface AuditLog {
  id: string;
  actor_id: string;
  actor_name: string;
  action: string;
  resource: string;
  result: 'SUCCESS' | 'FAILURE' | 'DENIED';
  ip_address: string;
  metadata?: Record<string, any>;
  created_at: string;
}
