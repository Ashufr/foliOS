#!/usr/bin/env bash
# Deploys the newest API image on the VM: pull, restart only the api container, wait until it is healthy.
#
# Lives at /opt/folios/deploy.sh. GitHub Actions runs it over SSH with a deploy key that is locked to this
# script (command="..." in ~/.ssh/authorized_keys), so that key can do nothing else on the VM.
# You can also run it by hand:  /opt/folios/deploy.sh
#
# Exit code 0 = new version is up and healthy; anything else = failed (the last api logs are printed).

set -euo pipefail
cd /opt/folios

# One deploy at a time, even if two pushes land close together.
exec 9>/tmp/folios-deploy.lock
if ! flock -n 9; then
	echo "!! Another deploy is already running, try again in a minute."
	exit 1
fi

echo "==> $(date -u '+%Y-%m-%d %H:%M:%S') UTC  deploying folios-api"

echo "==> Pulling the latest API image"
docker compose pull --quiet api

echo "==> Restarting api (postgres, redis and cloudflared keep running)"
docker compose up -d --no-deps api

echo "==> Waiting for api to report healthy (up to 3 minutes)"
status="starting"
for _ in $(seq 1 36); do
	container="$(docker compose ps -q api)"
	status="$(docker inspect --format '{{.State.Health.Status}}' "$container" 2>/dev/null || echo unknown)"
	case "$status" in
		healthy)
			image="$(docker inspect --format '{{.Config.Image}}' "$container")"
			echo "==> api is healthy, running $image"
			# The previous :latest image is now untagged ("dangling"); remove it to save disk.
			docker image prune -f >/dev/null
			exit 0
			;;
		unhealthy)
			break
			;;
	esac
	sleep 5
done

echo "!! api did not become healthy (last status: $status). Last 80 log lines:"
docker compose logs --no-color --tail 80 api
echo "!! To roll back: set API_IMAGE=ghcr.io/ashufr/folios-api:sha-<previous commit> in .env and run this script again."
exit 1
