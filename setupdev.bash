# curl -X POST http://localhost:5000/api/auth/register \
#   -H "Content-Type: application/json" \
#   -d '{
#     "email": "user1@example.com",
#     "password": "password123",
#     "firstName": "John1",
#     "lastName": "Doe"
#   }'


#!/bin/bash
set -e

# Create network if it doesn't exist
podman network exists mongo-net || podman network create mongo-net

# Run MongoDB with authentication
podman run -d --name mongo --network mongo-net -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=secret \
  mongo --bind_ip_all

# Run Mongo Express connected to MongoDB
podman run --name mongo-express --network mongo-net -p 8081:8081 \
  -e ME_CONFIG_MONGODB_ADMINUSERNAME=admin \
  -e ME_CONFIG_MONGODB_ADMINPASSWORD=secret \
  -e ME_CONFIG_MONGODB_SERVER=mongo \
  -e ME_CONFIG_BASICAUTH_USERNAME=admin \
  -e ME_CONFIG_BASICAUTH_PASSWORD=secret \
  mongo-express

echo "MongoDB and Mongo Express are running."
echo "Access Mongo Express at http://localhost:8081"
