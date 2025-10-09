docker-compose down -v --remove-orphans
docker system prune -f
docker-compose build db
docker-compose up -d db
docker-compose build backend
docker-compose up -d backend
docker-compose build frontend
docker-compose build ingress
docker-compose up -d
