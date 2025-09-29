# Docker Production Setup

This directory contains Docker configuration files for running the e-commerce application in production.

## Files

- `dockerfile.production` - Multi-stage Dockerfile for SvelteKit frontend
- `dockerfile.pocketbase` - Dockerfile for PocketBase backend
- `nginx.conf` - Nginx configuration for serving the SvelteKit app
- `nginx-proxy.conf` - Nginx reverse proxy configuration for production
- `env.example` - Environment variables template

## Quick Start

### Development
```bash
# Build and run the application
docker-compose up --build

# Access the application
# Frontend: http://localhost:80
# PocketBase Admin: http://localhost:8090/_/
```

### Production with SSL
```bash
# Create SSL certificates directory
mkdir -p docker/ssl

# Add your SSL certificates
# - docker/ssl/cert.pem
# - docker/ssl/key.pem

# Run with production profile
docker-compose --profile production up -d
```

## Environment Variables

Copy `docker/env.example` to `.env` and update the values:

```bash
cp docker/env.example .env
```

## Services

### Frontend (SvelteKit)
- **Port**: 80
- **Container**: ecom-web
- **Build**: Multi-stage build with Nginx
- **Features**: Gzip compression, static asset caching, SPA routing

### Backend (PocketBase)
- **Port**: 8090
- **Container**: ecom-pocketbase
- **Data**: Persistent volume for database
- **Features**: Auto-restart, data persistence

### Nginx Proxy (Optional)
- **Port**: 443 (HTTPS)
- **Features**: SSL termination, rate limiting, security headers
- **Profile**: production

## Production Deployment

1. **Prepare SSL certificates**:
   ```bash
   mkdir -p docker/ssl
   # Add your SSL certificates to docker/ssl/
   ```

2. **Update domain in nginx-proxy.conf**:
   ```nginx
   server_name your-domain.com;
   ```

3. **Deploy with production profile**:
   ```bash
   docker-compose --profile production up -d
   ```

## Data Persistence

- PocketBase data is stored in a Docker volume: `pocketbase_data`
- To backup data: `docker run --rm -v pocketbase_data:/data -v $(pwd):/backup alpine tar czf /backup/pocketbase-backup.tar.gz -C /data .`
- To restore data: `docker run --rm -v pocketbase_data:/data -v $(pwd):/backup alpine tar xzf /backup/pocketbase-backup.tar.gz -C /data`

## Monitoring

Check container status:
```bash
docker-compose ps
```

View logs:
```bash
docker-compose logs -f [service-name]
```

## Security Notes

- Change default admin credentials in PocketBase
- Use strong JWT secrets
- Configure proper SSL certificates
- Review and adjust rate limiting settings
- Keep Docker images updated
