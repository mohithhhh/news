import os
from typing import Dict

from google import genai
from dotenv import load_dotenv

from utils import parse_json_response

load_dotenv()

_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


async def compute_action_window(
    causal_chain: Dict,
    entity_exposure: Dict,
    classification: Dict,
    sector: str,
) -> Dict:
    """Compute urgency score and recommended actions for Indian SMBs."""

    first_order_text = "\n".join(
        f"• {item['impact']}" for item in causal_chain.get("first_order", [])
    )
    exposed_text = "\n".join(
        f"• {e['name']}: {e['reason']}"
        for e in entity_exposure.get("exposed_entities", [])[:4]
    )

    severity = classification.get("severity", "medium")
    sector_exposure = entity_exposure.get("sector_exposure", "medium")
    exposure_score = entity_exposure.get("exposure_score", 50)

    prompt = f"""You are a strategic advisor for Indian SMBs, specialising in crisis management and opportunity identification.

Event Summary: {causal_chain.get("event_summary", "Unknown event")}
Severity: {severity}
Sector: {sector}
Sector Exposure: {sector_exposure} (score: {exposure_score}/100)

Immediate Impacts:
{first_order_text}

Exposed Entities:
{exposed_text}

Task:
Provide clear, actionable guidance for an Indian SMB owner in the {sector} sector.
Actions must be concrete steps an owner can take (call supplier, hedge currency, etc.), not generic advice.

Return ONLY valid JSON — no preamble, no markdown:
{{
  "urgency": "act-now",
  "decision_window": "72 hours",
  "recommended_actions": [
    "Specific immediate action an SMB owner can take today",
    "Second concrete action",
    "Third action",
    "Fourth action"
  ],
  "historical_analogy": "Similar to [specific real event] in [year], which led to [outcome]. Indian SMBs that [specific action] were better positioned to [result]."
}}

Urgency rules:
- "act-now"  → critical or high severity AND high/medium exposure
- "watch"    → medium severity OR medium exposure
- "monitor"  → low severity AND low exposure

Decision window:
- "72 hours" → act-now
- "1 week"   → watch
- "1 month"  → monitor

Reference a real Indian economic event in the analogy where possible (e.g. 2016 demonetisation, 2013 rupee crisis, COVID lockdown 2020, 2022 RBI rate hike cycle)."""

    response = await _client.aio.models.generate_content(
        model="gemini-2.5-flash", contents=prompt
    )
    return parse_json_response(response.text)
