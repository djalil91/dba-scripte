export enum UserRole {
  ADMIN = 'Administrateur',
  CONTRIBUTOR = 'Contributeur',
  READER = 'Lecteur'
}

export enum DbmsType {
  ORACLE = 'Oracle',
  SQL_SERVER = 'SQL Server',
  POSTGRESQL = 'PostgreSQL',
  MYSQL = 'MySQL',
  BASH = 'Bash/Shell',
  POWERSHELL = 'PowerShell',
  OTHER = 'Autre'
}

export enum ScriptCategory {
  BACKUP = 'Backup',
  MONITORING = 'Monitoring',
  PERFORMANCE = 'Performance',
  MAINTENANCE = 'Maintenance',
  SECURITY = 'Sécurité',
  INDEXING = 'Indexation',
  MIGRATION = 'Migration',
  USER_MGMT = 'Gestion Utilisateurs',
  OTHER = 'Autre'
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface Script {
  id: string;
  title: string;
  description: string;
  code: string;
  dbms: DbmsType;
  category: ScriptCategory;
  author: string;
  tags: string[];
  createdAt: string; // ISO Date string
  updatedAt: string; // ISO Date string
  version: number;
}

export interface ScriptStats {
  totalScripts: number;
  byDbms: { name: string; value: number }[];
  byCategory: { name: string; value: number }[];
}