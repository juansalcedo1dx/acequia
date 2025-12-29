#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/var/backups/acequia"
DATE="$(date +%F_%H-%M-%S)"
FILE="$BACKUP_DIR/acequia_db_$DATE.sql.gz"

# Dump de la DB desde el contenedor Postgres y comprimir
docker exec acequia-db-1 pg_dump -U user ecommerce_db | gzip > "$FILE"

# Retención: borrar backups de más de 7 días
find "$BACKUP_DIR" -type f -name "acequia_db_*.sql.gz" -mtime +7 -delete
