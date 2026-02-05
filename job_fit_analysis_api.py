from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from job_fit_model import chain

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",   # future frontend
        "http://localhost:5173",   # Vite
        "chrome-extension://okangefohfnldadmmddaoifdabchefbd"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

cv_text = open("cv.txt").read()

class JobRequest(BaseModel):
    job_description: str

@app.post("/analyze-job")
def analyze_job(req: JobRequest):
    result = chain.invoke({
        "cv": cv_text,
        "job_description": req.job_description
    })
    return result.model_dump()
