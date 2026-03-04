import os
from typing import Dict

from google import genai
from dotenv import load_dotenv

from utils import parse_json_response

load_dotenv()

_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


async def classify_event(ingestion_results: Dict) -> Dict:
    """Classify the news event using Claude."""

    all_content = "\n\n---\n\n".join(
        [
            f"[{r['source_type'].upper()}] {r['title']}\n{r['content']}"
            for r in ingestion_results["all_results"][:8]
            if r.get("title") or r.get("content")
        ]
    )

    if not all_content.strip():
        all_content = "No content retrieved. Classify based on the query alone."

    prompt = f"""You are a financial news analyst specialising in Indian markets.

Analyse the news content below and classify the event. Return ONLY valid JSON — no preamble, no markdown.

News Content:
{all_content}

Return exactly this JSON structure (fill in real values):
{{
  "event_category": "monetary_policy",
  "severity": "high",
  "primary_entities": ["RBI", "Banks"],
  "region": "India",
  "confidence": 85
}}

Allowed values:
- event_category: "monetary_policy" | "trade" | "regulatory" | "market" | "geopolitical" | "supply_chain" | "currency" | "other"
- severity: "critical" | "high" | "medium" | "low"
- region: "India" | "Global" | "Asia"
- confidence: integer 0-100"""

    response = await _client.aio.models.generate_content(
        model="gemini-2.5-flash", contents=prompt
    )
    return parse_json_response(response.text)
