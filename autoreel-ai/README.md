# AutoReel AI - Generative Video Engine

## Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local dev)
- Python 3.10+ (for local dev)
- NVIDIA GPU (Optional, for local AI inference)

## Quick Start (Docker)

1. **Build and Run**

   ```bash
   docker-compose up --build
   ```

2. **Initialize Database (in a separate terminal)**
   Once the services are running, execute the database migration:

   ```bash
   docker-compose exec backend npx prisma db push
   ```

3. **Run Frontend (in another terminal)**
   Navigate to the frontend directory and start the development server.

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Access**
   - Frontend UI: `http://localhost:5173`
   - Backend API: `http://localhost:3000`
   - AI Service: `http://localhost:8000`

## Architecture

- **Frontend**: React (Vite) with TailwindCSS for the user interface.
- **Backend**: Node.js/Express handles project management and job orchestration.
- **Queue**: BullMQ (Redis) manages long-running video rendering tasks.
- **AI Service**: Python FastAPI service wraps the Diffusion models.
- **Database**: PostgreSQL stores project metadata and scene definitions.

## GPU Support

To enable GPU acceleration, uncomment the `deploy` section in `docker-compose.yml` under `ai-service` and ensure you have the NVIDIA Container Toolkit installed.
