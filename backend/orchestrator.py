from typing import List

from agents.ingestion import run_ingestion
from agents.classifier import classify_event
from agents.causal_chain import build_causal_chain
from agents.entity_exposure import map_entity_exposure
from agents.action_window import compute_action_window


async def orchestrate(query: str, sector: str, watchlist: List[str]) -> dict:
    """
    Multi-agent pipeline:
      Phase 1 — Ingestion:     3 agents in parallel (web, reddit, twitter)
      Phase 2 — Classify:      categorise the event
      Phase 3 — Causal Chain:  1st / 2nd / 3rd order impacts for the sector
      Phase 4 — Exposure:      map impacts to watchlist entities
      Phase 5 — Action Window: urgency score + recommended actions
    """

    # Phase 1: parallel ingestion
    ingestion_results = await run_ingestion(query)

    # Phase 2: event classification
    classification = await classify_event(ingestion_results)

    # Phase 3: causal chain (needs classification)
    causal_chain = await build_causal_chain(
        classification, query, sector, ingestion_results
    )

    # Phase 4: entity exposure (needs causal chain)
    entity_exposure = await map_entity_exposure(
        causal_chain, classification, watchlist, sector
    )

    # Phase 5: action window (needs all above)
    action_window = await compute_action_window(
        causal_chain, entity_exposure, classification, sector
    )

    return {
        "query": query,
        "sector": sector,
        "watchlist": watchlist,
        "classification": classification,
        "causal_chain": causal_chain,
        "entity_exposure": entity_exposure,
        "action_window": action_window,
        "sources": {
            "web_count": len(ingestion_results["web"]),
            "reddit_count": len(ingestion_results["reddit"]),
            "twitter_count": len(ingestion_results["twitter"]),
            "total_count": len(ingestion_results["all_results"]),
        },
    }
