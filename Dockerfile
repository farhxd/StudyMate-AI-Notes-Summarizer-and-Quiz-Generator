# StudyMate AI Production Container
FROM node:22-alpine

WORKDIR /app

# Copy package descriptors
COPY package*.json ./

# Install production dependencies
RUN npm ci

# Copy full application source
COPY . .

# Build Vite frontend bundle
RUN npm run build

# Expose server port 3000
EXPOSE 3000

ENV PORT=3000
ENV NODE_ENV=production

# Start production server
CMD ["npm", "start"]
