import { DbmsType, Script, ScriptCategory, User, UserRole } from './types';

export const CURRENT_USER: User = {
  id: 'u1',
  username: 'dba_admin',
  role: UserRole.ADMIN,
  avatarUrl: 'https://picsum.photos/200'
};

export const INITIAL_SCRIPTS: Script[] = [
  {
    id: 's1',
    title: 'Check Tablespace Usage',
    description: 'Vérifie l\'espace utilisé et libre des tablespaces Oracle.',
    code: `SELECT t.tablespace_name,
       t.total_space_mb,
       (t.total_space_mb - f.free_space_mb) used_space_mb,
       f.free_space_mb,
       ROUND(((t.total_space_mb - f.free_space_mb) / t.total_space_mb) * 100, 2) used_pct
FROM   (SELECT tablespace_name,
               ROUND(SUM(bytes) / 1024 / 1024) total_space_mb
        FROM   dba_data_files
        GROUP  BY tablespace_name) t,
       (SELECT tablespace_name,
               ROUND(SUM(bytes) / 1024 / 1024) free_space_mb
        FROM   dba_free_space
        GROUP  BY tablespace_name) f
WHERE  t.tablespace_name = f.tablespace_name
ORDER  BY used_pct DESC;`,
    dbms: DbmsType.ORACLE,
    category: ScriptCategory.MONITORING,
    author: 'Jean Dupont',
    tags: ['storage', 'capacity', 'tablespace'],
    createdAt: '2023-10-01T10:00:00Z',
    updatedAt: '2023-10-15T14:30:00Z',
    version: 1
  },
  {
    id: 's2',
    title: 'Index Fragmentation Report',
    description: 'Analyse la fragmentation des index sur une base SQL Server.',
    code: `SELECT dbschemas.[name] as 'Schema',
dbtables.[name] as 'Table',
dbindexes.[name] as 'Index',
indexstats.avg_fragmentation_in_percent,
indexstats.page_count
FROM sys.dm_db_index_physical_stats (DB_ID(), NULL, NULL, NULL, NULL) AS indexstats
INNER JOIN sys.tables dbtables on dbtables.[object_id] = indexstats.[object_id]
INNER JOIN sys.schemas dbschemas on dbtables.[schema_id] = dbschemas.[schema_id]
INNER JOIN sys.indexes as dbindexes on dbtables.[object_id] = dbindexes.[object_id]
AND indexstats.index_id = dbindexes.index_id
WHERE indexstats.database_id = DB_ID()
ORDER BY indexstats.avg_fragmentation_in_percent desc;`,
    dbms: DbmsType.SQL_SERVER,
    category: ScriptCategory.PERFORMANCE,
    author: 'Alice Martin',
    tags: ['index', 'fragmentation', 'maintenance'],
    createdAt: '2023-11-05T09:15:00Z',
    updatedAt: '2023-11-05T09:15:00Z',
    version: 1
  },
  {
    id: 's3',
    title: 'Backup PostgreSQL Database',
    description: 'Script Bash pour effectuer un dump complet d\'une base PG.',
    code: `#!/bin/bash
# Backup script for Postgres
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/postgres"
DB_NAME="production_db"

pg_dump -U postgres -h localhost -F c -b -v -f $BACKUP_DIR/$DB_NAME_$TIMESTAMP.backup $DB_NAME

# Retention policy: Delete files older than 7 days
find $BACKUP_DIR -type f -name "*.backup" -mtime +7 -delete`,
    dbms: DbmsType.BASH,
    category: ScriptCategory.BACKUP,
    author: 'SysAdmin',
    tags: ['backup', 'bash', 'automation'],
    createdAt: '2023-09-20T08:00:00Z',
    updatedAt: '2023-12-01T11:20:00Z',
    version: 2
  }
];
