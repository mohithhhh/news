import hashlib
import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

load_dotenv()

from orchestrator import orchestrate
from memory import event_store

app = FastAPI(
    title="Second-Order Impact Mapper",
    description="Multi-agent system for mapping business impacts of news events for Indian SMBs",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    query: str
    sector: str = "general"
    watchlist: List[str] = []


@app.get("/health")
async def health():
    return {"status": "ok", "cache_size": event_store.size()}


@app.post("/analyze")
async def analyze(request: AnalyzeRequest):
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    cache_key = hashlib.md5(
        f"{request.query.strip().lower()}:{request.sector}:{','.join(sorted(request.watchlist))}".encode()
    ).hexdigest()

    cached = event_store.get(cache_key)
    if cached:
        return {**cached, "cached": True}

    try:
        result = await orchestrate(
            query=request.query.strip(),
            sector=request.sector,
            watchlist=request.watchlist,
        )
        event_store.set(cache_key, result)
        return {**result, "cached": False}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
