# Imagen base ligera de Node.js
FROM node:20-alpine

# Carpeta de trabajo dentro del contenedor
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias de producción
RUN npm ci --only=production

# Copiar el resto del código
COPY . .

# Variables de entorno
ENV PORT=5000
EXPOSE 5000

# Comando de arranque
CMD ["npm", "start"]
