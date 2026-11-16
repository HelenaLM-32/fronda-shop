FROM postgres:16-alpine

# Los scripts de esta carpeta se ejecutan automáticamente la PRIMERA vez que se crea el volumen.
COPY fronda.sql /docker-entrypoint-initdb.d/01-fronda.sql
