import os
import json
import uuid
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from google.cloud import storage
from google.cloud import aiplatform
import vertexai
from vertexai.generative_models import GenerativeModel
import uvicorn

app = FastAPI(title="LLM Video Studio API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class VideoRequest(BaseModel):
    prompt: str
    duration_seconds: int = 15
    resolution: str = "720p"

class VideoResponse(BaseModel):
    video_url: str
    script: str

BUCKET_NAME = os.getenv("VIDEO_BUCKET", "llm-video-studio-videos")
GCP_PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT")

storage_client = None
bucket = None

@app.on_event("startup")
async def startup_event():
    global storage_client, bucket

    storage_client = storage.Client(project=GCP_PROJECT_ID)

    try:
        bucket = storage_client.get_bucket(BUCKET_NAME)
    except Exception:
        bucket = storage_client.create_bucket(BUCKET_NAME)

    aiplatform.init(project=GCP_PROJECT_ID, location="us-central1")
    vertexai.init(project=GCP_PROJECT_ID, location="us-central1")

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/generate-video", response_model=VideoResponse)
async def generate_video(request: VideoRequest):
    try:
        video_id = str(uuid.uuid4())

        script = await generate_script_with_llm(request.prompt)

        video_uri = await generate_video_with_vertex(request.prompt, video_id)

        signed_url = generate_signed_url(video_uri)

        return VideoResponse(
            video_url=signed_url,
            script=script
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

async def generate_script_with_llm(prompt: str) -> str:
    model = GenerativeModel("gemini-1.5-flash")

    system_prompt = """You are a script-writer for short AI-generated videos.
Given a user description, produce:
1. A 1-2 paragraph screenplay (dialogue optional).
2. A JSON array of key-frame objects:
   [{"time": 0, "description": "..."}, ...]
Return ONLY valid JSON with fields "script" and "key_frames"."""

    full_prompt = f"{system_prompt}\n\nUser description: {prompt}"

    response = model.generate_content(full_prompt)

    try:
        result = json.loads(response.text)
        return result.get("script", response.text)
    except:
        return response.text

async def generate_video_with_vertex(prompt: str, video_id: str) -> str:
    client = aiplatform.PredictionServiceClient()

    endpoint = aiplatform.PredictionServiceEndpoint(
        endpoint_name=f"projects/{GCP_PROJECT_ID}/locations/us-central1/publishers/google/models/video-001"
    )

    instances = [{
        "prompt": prompt,
        "config": {
            "duration_seconds": 15,
            "resolution": "720p"
        }
    }]

    response = client.predict(endpoint=endpoint.endpoint_name, instances=instances)

    video_uri = response.predictions[0].get("video_uri")

    if not video_uri:
        raise Exception("Failed to generate video")

    return video_uri

def generate_signed_url(video_uri: str) -> str:
    import datetime

    blob_name = video_uri.split("/")[-1]
    blob = bucket.blob(blob_name)

    url = blob.generate_signed_url(
        version="v4",
        expiration=datetime.timedelta(hours=24),
        method="GET"
    )

    return url

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", 8080)))