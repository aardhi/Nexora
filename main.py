"""
Nexora – Urban Planning API  v2.0
Simple single-file FastAPI backend.

Run:  uvicorn main:app --reload --host 0.0.0.0 --port 8001
      (or use start.sh)
"""

import math
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any

app = FastAPI(title="Nexora Urban Planning API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── City Coordinates ──────────────────────────────────────────────────────────
CITY_COORDS: Dict[str, Dict[str, Any]] = {
    "new york city, usa":        {"lat": 40.7128,  "lng": -74.0060,  "zoom": 12},
    "tokyo, japan":              {"lat": 35.6762,  "lng": 139.6503,  "zoom": 12},
    "mumbai, india":             {"lat": 19.0760,  "lng": 72.8777,   "zoom": 12},
    "copenhagen, denmark":       {"lat": 55.6761,  "lng": 12.5683,   "zoom": 13},
    "delhi, india":              {"lat": 28.6139,  "lng": 77.2090,   "zoom": 12},
    "london, uk":                {"lat": 51.5074,  "lng": -0.1278,   "zoom": 12},
    "singapore":                 {"lat": 1.3521,   "lng": 103.8198,  "zoom": 12},
    "barcelona, spain":          {"lat": 41.3851,  "lng": 2.1734,    "zoom": 13},
    "dubai, uae":                {"lat": 25.2048,  "lng": 55.2708,   "zoom": 12},
    "berlin, germany":           {"lat": 52.5200,  "lng": 13.4050,   "zoom": 12},
    "paris, france":             {"lat": 48.8566,  "lng": 2.3522,    "zoom": 12},
    "sydney, australia":         {"lat": -33.8688, "lng": 151.2093,  "zoom": 12},
    "los angeles, usa":          {"lat": 34.0522,  "lng": -118.2437, "zoom": 11},
    "shanghai, china":           {"lat": 31.2304,  "lng": 121.4737,  "zoom": 12},
    "seoul, south korea":        {"lat": 37.5665,  "lng": 126.9780,  "zoom": 12},
    "toronto, canada":           {"lat": 43.6532,  "lng": -79.3832,  "zoom": 12},
    "bangalore, india":          {"lat": 12.9716,  "lng": 77.5946,   "zoom": 12},
    "jakarta, indonesia":        {"lat": -6.2088,  "lng": 106.8456,  "zoom": 12},
    "cairo, egypt":              {"lat": 30.0444,  "lng": 31.2357,   "zoom": 12},
    "mexico city, mexico":       {"lat": 19.4326,  "lng": -99.1332,  "zoom": 12},
    "amsterdam, netherlands":    {"lat": 52.3676,  "lng": 4.9041,    "zoom": 13},
    "stockholm, sweden":         {"lat": 59.3293,  "lng": 18.0686,   "zoom": 12},
    "zurich, switzerland":       {"lat": 47.3769,  "lng": 8.5417,    "zoom": 13},
    "nairobi, kenya":            {"lat": -1.2921,  "lng": 36.8219,   "zoom": 12},
    "sao paulo, brazil":         {"lat": -23.5505, "lng": -46.6333,  "zoom": 12},
    # Tamil Nadu
    "chennai, tamil nadu":          {"lat": 13.0827, "lng": 80.2707, "zoom": 12},
    "coimbatore, tamil nadu":       {"lat": 11.0168, "lng": 76.9558, "zoom": 13},
    "madurai, tamil nadu":          {"lat": 9.9252,  "lng": 78.1198, "zoom": 13},
    "trichy, tamil nadu":           {"lat": 10.7905, "lng": 78.7047, "zoom": 13},
    "tiruchirappalli, tamil nadu":  {"lat": 10.7905, "lng": 78.7047, "zoom": 13},
    "salem, tamil nadu":            {"lat": 11.6643, "lng": 78.1460, "zoom": 13},
    "tirunelveli, tamil nadu":      {"lat": 8.7139,  "lng": 77.7567, "zoom": 13},
    "erode, tamil nadu":            {"lat": 11.3410, "lng": 77.7172, "zoom": 13},
    "vellore, tamil nadu":          {"lat": 12.9165, "lng": 79.1325, "zoom": 13},
    "tamil nadu":                   {"lat": 11.1271, "lng": 78.6569, "zoom": 8},
}

DEFAULT_COORDS = {"lat": 20.0, "lng": 0.0, "zoom": 3}

# ── Pydantic Models ───────────────────────────────────────────────────────────
class CityInput(BaseModel):
    city: str = ""
    population: int = 5000   # people / km²
    traffic: int = 50        # 0–100
    pollution: int = 50      # 0–100
    land_usage: int = 50     # 0–100

class MapMarker(BaseModel):
    lat: float
    lng: float
    type: str        # park | road | transport | zone
    label: str
    color: str
    radius: int = 350

class Recommendation(BaseModel):
    title: str
    desc: str
    impact: str
    category: str
    icon: str

class CommunityImpact(BaseModel):
    traffic_reduction: int
    air_improvement: int
    quality_of_life: int
    cost_estimate: str
    timeline: str
    green_coverage: int

class AnalysisResult(BaseModel):
    score: int
    aqi_current: int
    aqi_proposed: int
    carbon_current: str
    carbon_proposed: str
    recommendations: List[Recommendation]
    impact: CommunityImpact
    chart_labels: List[str]
    current_data: List[float]
    proposed_data: List[float]
    markers: List[MapMarker]
    city_coords: Dict[str, Any]
    summary: str
    city_label: str

# ── Helpers ───────────────────────────────────────────────────────────────────
def find_coords(city_name: str) -> Dict[str, Any]:
    key = city_name.lower().strip()
    for db_key, coords in CITY_COORDS.items():
        city_main = key.split(",")[0].strip()
        db_main   = db_key.split(",")[0].strip()
        if city_main in db_main or db_main in city_main:
            return coords
    return DEFAULT_COORDS

def compute_score(pop: int, traffic: int, pollution: int, land: int) -> int:
    t_pen   = (traffic / 100) * 26
    p_pen   = (pollution / 100) * 36
    l_bonus = 16 if 28 <= land <= 72 else 4
    pop_sc  = max(0.0, min(20.0, 20 - abs(8500 - pop) / 900))
    return max(10, min(98, round(88 - t_pen - p_pen + l_bonus + pop_sc)))

def build_proposals(pop, traffic, pollution, land, lat, lng):
    recs: List[Recommendation] = []
    markers: List[MapMarker] = []

    if traffic > 55:
        r = round(traffic * 0.36)
        recs.append(Recommendation(
            title="Smart Road Network Expansion", icon="🚗", category="traffic",
            desc=(f"Deploy AI-synchronised signal grids on {max(2, round(traffic/20))} arterials. "
                  f"Introduce BRT corridors with adaptive routing, cutting commute by {round(traffic*0.14)} min."),
            impact=f"↓ {r}% congestion  ·  Saves {round(r*2.4)}M vehicle-hours/yr",
        ))
        for i in range(3):
            a = (i / 3) * 2 * math.pi
            markers.append(MapMarker(lat=lat+.019*math.cos(a), lng=lng+.024*math.sin(a),
                                     type="road", label=f"Road Corridor {i+1}", color="#f59e0b", radius=460))

    if pollution > 35:
        ai, pc = round(pollution * 0.30), max(3, round(pollution / 17))
        recs.append(Recommendation(
            title="Green Space & Pollution Mitigation", icon="🌳", category="green",
            desc=(f"Establish {pc} micro-forest clusters (~{pc*28} ha total). "
                  f"Install tree corridors along {round(pollution/14)} km of arterial roads."),
            impact=f"↓ {ai}% air pollution  ·  +{pc} green zones  ·  ↑ 20% biodiversity",
        ))
        for i in range(pc):
            a = (i / pc) * 2 * math.pi + 0.6
            markers.append(MapMarker(lat=lat+.023*math.cos(a), lng=lng+.029*math.sin(a),
                                     type="park", label=f"Green Zone {chr(65+i)}", color="#10b981", radius=390))

    if traffic > 45 or pop > 7000:
        recs.append(Recommendation(
            title="Public Transport Enhancement", icon="🚌", category="transport",
            desc=("Introduce electric BRT on 3 high-demand corridors. "
                  "Extend metro with 2 new interchange nodes. Deploy e-bike docking every 400 m."),
            impact=f"↓ {round(traffic*0.22+10)}% private vehicle dependency",
        ))
        for i in range(3):
            a = (i / 3) * 2 * math.pi + 1.2
            markers.append(MapMarker(lat=lat+.014*math.cos(a), lng=lng+.017*math.sin(a),
                                     type="transport", label=f"Transit Hub {i+1}", color="#0284c7", radius=270))

    if land > 68:
        recs.append(Recommendation(
            title="Mixed-Use Zoning Reform", icon="🏘️", category="infrastructure",
            desc=("Convert mono-use plots to mixed development with 40% green cover mandate. "
                  "Introduce 8-minute walkable neighbourhood clusters."),
            impact=f"↑ {round(land*0.18)}% walkability  ·  ↑ {round(land*0.12)}% local GDP",
        ))

    if pop > 10500:
        recs.append(Recommendation(
            title="Vertical Density & Affordable Housing", icon="🏗️", category="infrastructure",
            desc=("Enable transit-oriented development within 500 m of metro nodes. "
                  "30% affordable housing mandate in projects above 8 floors."),
            impact=f"↑ {min(38, round(pop/570))}% housing capacity without sprawl",
        ))

    if pollution > 50:
        recs.append(Recommendation(
            title="Renewable Energy Microgrids", icon="⚡", category="green",
            desc=("Deploy solar+battery microgrids on all public buildings. "
                  "Mandate EV-charging in new parking. Phase out diesel generators in 24 months."),
            impact=f"↓ {round(pollution*0.23)}% carbon footprint  ·  ↑ energy resilience",
        ))

    if not recs:
        recs.append(Recommendation(
            title="Optimise Existing Infrastructure", icon="✅", category="infrastructure",
            desc="Parameters are well-balanced. Focus on predictive AI maintenance and smart utility networks.",
            impact="↑ 6–10% overall efficiency",
        ))

    return recs[:5], markers

# ── Endpoints ─────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "operational", "service": "Nexora Urban Planning API v2.0"}

@app.post("/api/analyze", response_model=AnalysisResult)
def analyze(data: CityInput):
    pop, traffic, pollution, land = data.population, data.traffic, data.pollution, data.land_usage
    coords      = find_coords(data.city)
    lat, lng    = coords["lat"], coords["lng"]

    score       = compute_score(pop, traffic, pollution, land)
    aqi_cur     = max(22, round(32 + traffic * 1.6 + pollution * 1.3))
    aqi_prop    = max(15, round(aqi_cur * 0.67))
    c_now       = round((pop * traffic) / 5000 + pollution * 10)
    c_prop      = round(c_now * 0.62)

    recs, markers = build_proposals(pop, traffic, pollution, land, lat, lng)

    current_data  = [traffic, min(100, round(pollution*1.4)), min(100, round(pop/200)), land]
    proposed_data = [
        max(10, traffic - round(traffic * .36)),
        max(10, pollution - round(pollution * .30)),
        min(100, round(pop / 200 * .88)),
        65 if land > 68 else land,
    ]

    impact = CommunityImpact(
        traffic_reduction = round(traffic * .36) if traffic > 40 else 8,
        air_improvement   = round(pollution * .30) if pollution > 30 else 5,
        quality_of_life   = min(42, round((traffic/100 + pollution/100) * 23) + 8),
        cost_estimate     = f"${round((pop * traffic * .5 + pollution * 100) / 1000)}M",
        timeline          = "18–36 months" if traffic > 70 or pollution > 70 else "12–24 months",
        green_coverage    = min(50, round(pollution * .31 + 10)),
    )

    city_label = data.city.strip() or "Selected Region"
    return AnalysisResult(
        score=score,
        aqi_current=aqi_cur, aqi_proposed=aqi_prop,
        carbon_current=f"{c_now}k tons", carbon_proposed=f"{c_prop}k tons",
        recommendations=recs, impact=impact,
        chart_labels=["Traffic Load", "Air Pollution", "Pop. Density", "Land Usage"],
        current_data=current_data, proposed_data=proposed_data,
        markers=markers, city_coords=coords,
        summary=(f"Nexora AI identified {len(recs)} improvement vectors for {city_label}. "
                 f"Estimated QoL gain: +{impact.quality_of_life}% over {impact.timeline}."),
        city_label=city_label,
    )
