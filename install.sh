
#!/bin/bash

# BANANAGRAM SERVER INSTALLER
# IP: 144.31.112.109

echo "🍌 Starting Bananagram Server Deployment..."

# 1. Update System
echo "🔄 Updating system packages..."
sudo apt-get update -y

# 2. Install Docker & Docker Compose if missing
if ! command -v docker &> /dev/null
then
    echo "🐳 Installing Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
else
    echo "✅ Docker is already installed."
fi

# 3. Clean up old containers/images to force rebuild (fixes missing modules)
echo "🧹 Cleaning up old builds..."
sudo docker compose down
sudo docker system prune -f

# 4. Build and Run
echo "🚀 Building application (this handles npm install automatically)..."
# We use --build to ensure changes in package.json/Dockerfile are picked up
sudo docker compose up -d --build

echo "---------------------------------------------------"
echo "✅ DEPLOYMENT SUCCESSFUL!"
echo "---------------------------------------------------"
echo "🌍 Web App:     http://144.31.112.109"
echo "🗄️  Database:    144.31.112.109:5432 (PostgreSQL)"
echo "---------------------------------------------------"
echo "Logs:"
sudo docker compose logs -f --tail=20
