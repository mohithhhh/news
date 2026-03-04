import asyncio
import os
from typing import Dict, List

from dotenv import load_dotenv
from tavily import TavilyClient

load_dotenv()

_client = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))


def _search(query: str, **kwargs) -> List[Dict]:
    """Sync Tavily search; wrapped for asyncio.to_thread."""
    try:
        response = _client.search(
            query=query,
            search_depth="advanced",
            max_results=5,
            **kwargs,
        )
        return response.get("results", [])
    except Exception:
        return []


def _normalize(results: List[Dict], source_type: str) -> List[Dict]:
    return [
        {
            "title": r.get("title", ""),
            "content": r.get("content", "")[:600],
            "url": r.get("url", ""),
            "source_type": source_type,
        }
        for r in results
    ]


async def web_agent(query: str) -> List[Dict]:
    results = await asyncio.to_thread(
        _search,
        query,
        exclude_domains=["reddit.com", "twitter.com", "x.com"],
    )
    return _normalize(results, "web")


async def reddit_agent(query: str) -> List[Dict]:
    results = await asyncio.to_thread(
        _search,
        query,
        include_domains=["reddit.com"],
    )
    return _normalize(results, "reddit")


async def twitter_agent(query: str) -> List[Dict]:
    # Tavily may not always surface Twitter results; fall back gracefully
    results = await asyncio.to_thread(
        _search,
        f"{query} site:twitter.com OR site:x.com",
        include_domains=["twitter.com", "x.com"],
    )
    return _normalize(results, "twitter")


async def run_ingestion(query: str) -> Dict:
    """Run all three ingestion agents in parallel."""
    web, reddit, twitter = await asyncio.gather(
        web_agent(query),
        reddit_agent(query),
        twitter_agent(query),
        return_exceptions=True,
    )

    web = web if isinstance(web, list) else []
    reddit = reddit if isinstance(reddit, list) else []
    twitter = twitter if isinstance(twitter, list) else []

    return {
        "web": web,
        "reddit": reddit,
        "twitter": twitter,
        "all_results": web + reddit + twitter,
    }
