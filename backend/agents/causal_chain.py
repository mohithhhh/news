import os
from typing import Dict

from google import genai
from dotenv import load_dotenv

from utils import parse_json_response

load_dotenv()

_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


async def build_causal_chain(
    classification: Dict,
    query: str,
    sector: str,
    ingestion_results: Dict,
) -> Dict:
    """Build 1st / 2nd / 3rd order causal chain for Indian SMBs in the given sector."""

    news_summary = "\n".join(
        [
            f"• {r['title']}: {r['content'][:250]}"
            for r in ingestion_results["all_results"][:6]
            if r.get("title")
        ]
    ) or "No additional context retrieved."

    prompt = f"""You are a senior economic analyst specialising in Indian SMB (Small and Medium Business) impacts.

Analyse this news event and map its cascading causal chain for Indian SMBs operating in the **{sector}** sector.

Event: {query}
Category: {classification.get("event_category", "unknown")}
Severity: {classification.get("severity", "unknown")}
Primary Entities: {", ".join(classification.get("primary_entities", []))}
Region: {classification.get("region", "India")}

News Context:
{news_summary}

Instructions:
- Be specific to Indian SMBs in the {sector} sector.
- First order = direct, near-certain effects within 24-48 hours.
- Second order = indirect downstream effects over 1-2 weeks.
- Third order = systemic / structural shifts over 1-3 months.
- Provide 2-3 items per order level.

Return ONLY valid JSON — no preamble, no markdown:
{{
  "event_summary": "2-3 sentence plain-English summary of the event and its context",
  "first_order": [
    {{"impact": "Specific direct impact on {sector} SMBs", "timeline": "24-48h", "certainty": "high"}},
    {{"impact": "Another direct impact", "timeline": "24-48h", "certainty": "high"}}
  ],
  "second_order": [
    {{"impact": "Downstream cascading effect", "timeline": "1-2 weeks", "certainty": "medium"}},
    {{"impact": "Another downstream effect", "timeline": "1-2 weeks", "certainty": "medium"}}
  ],
  "third_order": [
    {{"impact": "Long-term structural / systemic change", "timeline": "1-3 months", "certainty": "low"}},
    {{"impact": "Another structural shift", "timeline": "1-3 months", "certainty": "low"}}
  ]
}}

certainty values: "high" | "medium" | "low"
"""

    response = await _client.aio.models.generate_content(
        model="gemini-2.5-flash", contents=prompt
    )
    return parse_json_response(response.text)
