import os
from typing import Dict, List

from google import genai
from dotenv import load_dotenv

from utils import parse_json_response

load_dotenv()

_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


async def map_entity_exposure(
    causal_chain: Dict,
    classification: Dict,
    watchlist: List[str],
    sector: str,
) -> Dict:
    """Map causal impacts to specific entities in the watchlist and the broader sector."""

    first_order_text = "\n".join(
        f"• {item['impact']} ({item['certainty']} certainty)"
        for item in causal_chain.get("first_order", [])
    )
    second_order_text = "\n".join(
        f"• {item['impact']} ({item['certainty']} certainty)"
        for item in causal_chain.get("second_order", [])
    )

    watchlist_str = (
        ", ".join(watchlist) if watchlist else "No specific companies provided"
    )

    prompt = f"""You are a business analyst assessing corporate exposure to economic events for Indian SMBs.

Event Summary: {causal_chain.get("event_summary", "Unknown event")}
Sector Focus: {sector}
Event Severity: {classification.get("severity", "unknown")}

Key Impacts:
First Order:
{first_order_text}

Second Order:
{second_order_text}

Watchlist: {watchlist_str}

Task:
1. Assess how exposed the **{sector}** sector is overall.
2. For each watchlist company (or infer 2-3 representative sector players if none listed), explain their specific exposure.
3. Identify any entities / business models that are relatively protected.

Return ONLY valid JSON — no preamble, no markdown:
{{
  "sector_exposure": "high",
  "exposure_score": 72,
  "exposed_entities": [
    {{
      "name": "Company or entity name",
      "reason": "Specific reason why this entity is exposed to the event impacts",
      "exposure": "high"
    }}
  ],
  "safe_entities": [
    {{
      "name": "Company or entity name",
      "reason": "Why this entity is relatively insulated from the impacts"
    }}
  ]
}}

Allowed values:
- sector_exposure: "high" | "medium" | "low"
- exposure_score: integer 0-100
- entity exposure: "high" | "medium" | "low"

Provide at least 2 entries in exposed_entities and 1-2 in safe_entities."""

    response = await _client.aio.models.generate_content(
        model="gemini-2.5-flash", contents=prompt
    )
    return parse_json_response(response.text)
