from fastapi import FastAPI
from pydantic import BaseModel
from engine import engine

app = FastAPI()

class ClipRequest(BaseModel):
    prompt: str
    duration: int
    seed: int
    aspect_ratio: str

@app.get("/")
def health():
    return {"status": "online", "device": engine.device}

@app.post("/generate-clip")
def generate_clip(req: ClipRequest):
    video_url = engine.generate_clip(req.prompt, req.duration, req.seed)
    return {"video_url": video_url, "status": "success"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)