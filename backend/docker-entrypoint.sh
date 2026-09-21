#!/bin/sh
# Container entrypoint: apply migrations + collect static, then exec the CMD.
set -e

python manage.py migrate --noinput
python manage.py collectstatic --noinput

exec "$@"
