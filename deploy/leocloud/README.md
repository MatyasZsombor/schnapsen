# LeoCloud

Deployment auf LeoCloud (Kubernetes der HTL Leonding), siehe `.claude/skills/leocloud`.
Ein Pod mit SQLite auf einem 1-GiB-Volume, Service auf Port 80, Ingress auf dem
eigenen Hostnamen. Läuft im Testmodus (Zahlungen und E-Mails).

```sh
host=<name>.cloud.htl-leonding.ac.at          # leocloud get template nginx | grep host
tag="$(date -u +%Y%m%d-%H%M%S)"
image=ghcr.io/<github-user>/schnapsen:$tag
docker buildx build --platform linux/amd64 -t "$image" --push .
sed -e "s|HOST|$host|g" -e "s|IMAGE|$image|g" deploy/leocloud/schnapsen.yaml | kubectl apply -f -
kubectl rollout status deployment/schnapsen
```
