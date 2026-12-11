# Dockerfile de VisionPoche
# Construire l'image :  docker build -t visionpoche .
# Lancer l'appli :      docker run -d -p 8081:80 --name vp visionpoche
# Puis ouvrir :         http://localhost:8081

# 1. On part d'une image officielle et légère contenant le serveur web nginx
FROM nginx:alpine

# 2. On remplace sa configuration par la nôtre
COPY devops/nginx-docker.conf /etc/nginx/conf.d/default.conf

# 3. On copie les fichiers de l'appli dans le dossier servi par nginx
COPY app/ /usr/share/nginx/html/

RUN chmod -R a+rX /usr/share/nginx/html

# 4. Le conteneur écoute sur le port 80
EXPOSE 80
