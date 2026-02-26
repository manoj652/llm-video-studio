# LLM Video Studio

Turn your text descriptions into cinematic videos using AI!

## 🎬 What it does

Describe a video in plain English, and this app will:
1. Use **Vertex AI Gemini** to generate a screenplay and storyboard
2. Use **Vertex AI Video Gen** to create a 15-30 second video
3. Return a shareable video URL

## 🚀 Quick Start

### Local Development

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Deployment

This app is configured for deployment on Google Cloud Run:

1. Set up GCP project with required APIs
2. Configure GitHub Actions secrets:
   - `GCP_PROJECT_ID`
   - `GCP_SA_KEY` (base64-encoded service account JSON)
3. Push to main branch to trigger deployment

## 📁 Project Structure

- `frontend/` - React app with Tailwind CSS
- `backend/` - FastAPI Python backend
- `infra/` - Terraform and deployment scripts
- `.github/workflows/` - CI/CD pipeline