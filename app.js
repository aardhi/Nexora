/**
 * Nexora – AI Urban Planning Dashboard
 * JS  v2.0
 * ─────────────────────────────────────
 * - Fetches analysis from FastAPI backend (fallback: local engine)
 * - Initialises Leaflet map with CartoDB tiles
 * - Draws geo-markers for proposed interventions
 * - Animates score ring, metrics, chart, impact panel
 */

// ── Constants ──────────────────────────────────────────────────────────────
const API_URL = 'http://localhost:8000/api/analyze';

// Fallback city coordinates for local simulation
const CITY_COORDS_LOCAL = {
    'new york city, usa':    { lat: 40.7128,  lng: -74.0060,  zoom: 12 },
    'tokyo, japan':          { lat: 35.6762,  lng: 139.6503,  zoom: 12 },
    'mumbai, india':         { lat: 19.0760,  lng: 72.8777,   zoom: 12 },
    'copenhagen, denmark':   { lat: 55.6761,  lng: 12.5683,   zoom: 13 },
    'delhi, india':          { lat: 28.6139,  lng: 77.2090,   zoom: 12 },
    'london, uk':            { lat: 51.5074,  lng: -0.1278,   zoom: 12 },
    'singapore':             { lat: 1.3521,   lng: 103.8198,  zoom: 12 },
    'barcelona, spain':      { lat: 41.3851,  lng: 2.1734,    zoom: 13 },
    'dubai, uae':            { lat: 25.2048,  lng: 55.2708,   zoom: 12 },
    'berlin, germany':       { lat: 52.5200,  lng: 13.4050,   zoom: 12 },
    'paris, france':         { lat: 48.8566,  lng: 2.3522,    zoom: 12 },
    'sydney, australia':     { lat: -33.8688, lng: 151.2093,  zoom: 12 },
    'los angeles, usa':      { lat: 34.0522,  lng: -118.2437, zoom: 11 },
    'seoul, south korea':    { lat: 37.5665,  lng: 126.9780,  zoom: 12 },
    'toronto, canada':       { lat: 43.6532,  lng: -79.3832,  zoom: 12 },
    'bangalore, india':      { lat: 12.9716,  lng: 77.5946,   zoom: 12 },
    'amsterdam, netherlands': { lat: 52.3676, lng: 4.9041,    zoom: 13 },
    'nairobi, kenya':        { lat: -1.2921,  lng: 36.8219,   zoom: 12 },
    'são paulo, brazil':     { lat: -23.5505, lng: -46.6333,  zoom: 12 },
    // Tamil Nadu, India
    'chennai, tamil nadu':       { lat: 13.0827,  lng: 80.2707,  zoom: 12 },
    'coimbatore, tamil nadu':    { lat: 11.0168,  lng: 76.9558,  zoom: 13 },
    'madurai, tamil nadu':       { lat: 9.9252,   lng: 78.1198,  zoom: 13 },
    'trichy, tamil nadu':        { lat: 10.7905,  lng: 78.7047,  zoom: 13 },
    'tiruchirappalli, tamil nadu':{ lat: 10.7905,  lng: 78.7047,  zoom: 13 },
    'salem, tamil nadu':         { lat: 11.6643,  lng: 78.1460,  zoom: 13 },
    'tirunelveli, tamil nadu':   { lat: 8.7139,   lng: 77.7567,  zoom: 13 },
    'erode, tamil nadu':         { lat: 11.3410,  lng: 77.7172,  zoom: 13 },
    'vellore, tamil nadu':       { lat: 12.9165,  lng: 79.1325,  zoom: 13 },
    'tamil nadu':                { lat: 11.1271,  lng: 78.6569,  zoom: 8  },
};

// Mock city data for auto-fill
const CITY_DATA = {
    'new york city, usa':   { pop: 11000, traffic: 85, pollution: 65, land: 90 },
    'tokyo, japan':         { pop: 14000, traffic: 60, pollution: 35, land: 95 },
    'mumbai, india':        { pop: 18000, traffic: 95, pollution: 85, land: 55 },
    'copenhagen, denmark':  { pop: 4000,  traffic: 20, pollution: 14, land: 80 },
    'delhi, india':         { pop: 17000, traffic: 92, pollution: 90, land: 60 },
    'london, uk':           { pop: 6000,  traffic: 72, pollution: 50, land: 85 },
    'singapore':            { pop: 8500,  traffic: 45, pollution: 30, land: 90 },
    'barcelona, spain':     { pop: 7000,  traffic: 65, pollution: 45, land: 75 },
    'dubai, uae':           { pop: 5000,  traffic: 80, pollution: 55, land: 70 },
    'berlin, germany':      { pop: 5000,  traffic: 55, pollution: 40, land: 72 },
    'paris, france':        { pop: 8000,  traffic: 78, pollution: 58, land: 88 },
    'sydney, australia':    { pop: 4500,  traffic: 58, pollution: 28, land: 65 },
    'los angeles, usa':     { pop: 7000,  traffic: 88, pollution: 70, land: 75 },
    'seoul, south korea':   { pop: 13000, traffic: 75, pollution: 62, land: 92 },
    'toronto, canada':      { pop: 5500,  traffic: 60, pollution: 35, land: 70 },
    'bangalore, india':     { pop: 10000, traffic: 88, pollution: 72, land: 65 },
    // Tamil Nadu
    'chennai, tamil nadu':       { pop: 13000, traffic: 88, pollution: 72, land: 80 },
    'coimbatore, tamil nadu':    { pop: 7500,  traffic: 68, pollution: 52, land: 70 },
    'madurai, tamil nadu':       { pop: 8000,  traffic: 75, pollution: 62, land: 72 },
    'trichy, tamil nadu':        { pop: 6500,  traffic: 65, pollution: 55, land: 68 },
    'tiruchirappalli, tamil nadu':{ pop: 6500,  traffic: 65, pollution: 55, land: 68 },
    'salem, tamil nadu':         { pop: 6000,  traffic: 60, pollution: 58, land: 65 },
    'tirunelveli, tamil nadu':   { pop: 5000,  traffic: 55, pollution: 48, land: 60 },
    'erode, tamil nadu':         { pop: 4500,  traffic: 52, pollution: 45, land: 58 },
    'vellore, tamil nadu':       { pop: 5500,  traffic: 58, pollution: 50, land: 62 },
};

// ── DOM Refs ───────────────────────────────────────────────────────────────
const cityInput    = document.getElementById('cityInput');
const sliderPop    = document.getElementById('sliderPop');
const sliderTraffic= document.getElementById('sliderTraffic');
const sliderPoll   = document.getElementById('sliderPollution');
const sliderLand   = document.getElementById('sliderLand');

const valPop       = document.getElementById('valPop');
const valTraffic   = document.getElementById('valTraffic');
const valPollution = document.getElementById('valPollution');
const valLand      = document.getElementById('valLand');

const generateBtn  = document.getElementById('generateBtn');
const summaryBar   = document.getElementById('summaryBar');
const ringPath     = document.getElementById('ringPath');
const ringText     = document.getElementById('ringText');
const aqiVal       = document.getElementById('aqiVal');
const aqiSub       = document.getElementById('aqiSub');
const carbonVal    = document.getElementById('carbonVal');
const carbonSub    = document.getElementById('carbonSub');
const recList      = document.getElementById('recList');
const mapBadge     = document.getElementById('mapBadge');

const impTraffic   = document.getElementById('impTraffic');
const impAir       = document.getElementById('impAir');
const impQol       = document.getElementById('impQol');
const impCost      = document.getElementById('impCost');
const impTime      = document.getElementById('impTime');
const impGreen     = document.getElementById('impGreen');

// ── Leaflet Map ────────────────────────────────────────────────────────────
let map, layerGroup, chart;

function initMap() {
    map = L.map('map', { zoomControl: true, scrollWheelZoom: true })
           .setView([20, 0], 2);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://carto.com">CARTO</a> | Nexora',
        maxZoom: 19,
        subdomains: 'abcd',
    }).addTo(map);

    layerGroup = L.layerGroup().addTo(map);
}

function renderMarkers(markers, cityCoords) {
    layerGroup.clearLayers();

    if (cityCoords && cityCoords.lat) {
        map.flyTo([cityCoords.lat, cityCoords.lng], cityCoords.zoom || 12, {
            duration: 1.8, easeLinearity: 0.3,
        });
    }

    const colours = {
        park:      '#10b981',
        road:      '#f59e0b',
        transport: '#0284c7',
        zone:      '#8b5cf6',
    };

    (markers || []).forEach(m => {
        const c = colours[m.type] || '#8b5cf6';
        L.circle([m.lat, m.lng], {
            radius: m.radius || 350,
            color: c,
            fillColor: c,
            fillOpacity: 0.22,
            weight: 2,
        }).bindPopup(`
            <div style="font-family:Inter,sans-serif;padding:4px">
                <div style="font-weight:700;color:${c};margin-bottom:4px">${m.label}</div>
                <div style="font-size:12px;color:#475569;text-transform:capitalize">Type: ${m.type}</div>
            </div>
        `).addTo(layerGroup);
    });
}

// ── Chart ──────────────────────────────────────────────────────────────────
function initChart() {
    const ctx = document.getElementById('impactChart').getContext('2d');
    Chart.defaults.color = '#64748b';
    Chart.defaults.font.family = "'Inter', sans-serif";

    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Traffic', 'Air Pollution', 'Pop. Density', 'Land Usage'],
            datasets: [
                {
                    label: 'Current',
                    data: [75, 65, 55, 50],
                    backgroundColor: 'rgba(15,23,42,0.10)',
                    borderColor: 'rgba(15,23,42,0.25)',
                    borderWidth: 1, borderRadius: 6,
                },
                {
                    label: 'AI Proposed',
                    data: [40, 40, 45, 45],
                    backgroundColor: 'rgba(0,137,123,0.4)',
                    borderColor: '#00897b',
                    borderWidth: 1, borderRadius: 6,
                },
            ],
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top', labels: { color: '#334155', font: { size: 12 } } },
            },
            scales: {
                y: { beginAtZero: true, max: 100, grid: { color: 'rgba(0,0,0,0.04)' } },
                x: { grid: { display: false } },
            },
            animation: { duration: 800, easing: 'easeInOutQuart' },
        },
    });
}

function updateChart(labels, current, proposed) {
    chart.data.labels = labels || chart.data.labels;
    chart.data.datasets[0].data = current;
    chart.data.datasets[1].data = proposed;
    chart.update();
}

// ── Score Ring Animation ────────────────────────────────────────────────────
function animateScore(target) {
    let cur = 0;
    const step = () => {
        cur = Math.min(cur + 1, target);
        ringText.textContent = cur;
        ringPath.setAttribute('stroke-dasharray', `${cur},100`);

        if (cur < 40)      ringPath.style.stroke = '#ef4444';
        else if (cur < 70) ringPath.style.stroke = '#f59e0b';
        else               ringPath.style.stroke = '#10b981';

        if (cur < target) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

// ── Slider Display Labels ──────────────────────────────────────────────────
const trafficLabel = v => v > 80 ? 'Severe' : v > 60 ? 'High' : v > 40 ? 'Moderate' : 'Low';
const pollLabel    = v => v > 75 ? 'Hazardous' : v > 50 ? 'High' : v > 25 ? 'Moderate' : 'Low';
const landLabel    = v => v > 75 ? 'Dense Urban' : v > 50 ? 'Mixed Use' : v > 25 ? 'Suburban' : 'Rural';

function updateDisplays() {
    valPop.textContent     = `${Number(sliderPop.value).toLocaleString()} /km²`;
    valTraffic.textContent = trafficLabel(+sliderTraffic.value);
    valPollution.textContent = pollLabel(+sliderPoll.value);
    valLand.textContent    = landLabel(+sliderLand.value);
}

// ── City Selector ──────────────────────────────────────────────────────────
function handleCityInput() {
    const key = cityInput.value.toLowerCase().trim();
    const data = CITY_DATA[key];
    if (data) {
        sliderPop.value     = data.pop;
        sliderTraffic.value = data.traffic;
        sliderPoll.value    = data.pollution;
        sliderLand.value    = data.land;
        updateDisplays();

        // Pan map immediately
        const coords = CITY_COORDS_LOCAL[key];
        if (coords && layerGroup) {
            map.flyTo([coords.lat, coords.lng], coords.zoom || 12, { duration: 1.5 });
            mapBadge.textContent = cityInput.value;
        }
    }
}

// ── Recommendations Renderer ────────────────────────────────────────────────
const catClass = { traffic: 'cat-traffic', green: 'cat-green', transport: 'cat-transport', infrastructure: '' };

function renderRecs(recs) {
    recList.innerHTML = '';
    if (!recs || recs.length === 0) {
        recList.innerHTML = '<li class="rec-empty">No recommendations generated.</li>';
        return;
    }
    recs.forEach(r => {
        const li = document.createElement('li');
        li.className = `rec-item ${catClass[r.category] || ''}`;
        li.innerHTML = `
            <div class="rec-header">
                <span class="rec-icon">${r.icon}</span>
                <span class="rec-title">${r.title}</span>
            </div>
            <div class="rec-desc">${r.desc}</div>
            <span class="rec-impact">${r.impact}</span>
        `;
        recList.appendChild(li);
    });
}

// ── Impact Panel Update ─────────────────────────────────────────────────────
function renderImpact(impact) {
    impTraffic.textContent = impact.traffic_reduction + '%';
    impAir.textContent     = impact.air_improvement   + '%';
    impQol.textContent     = '+' + impact.quality_of_life + '%';
    impCost.textContent    = impact.cost_estimate;
    impTime.textContent    = impact.timeline;
    impGreen.textContent   = '+' + impact.green_coverage + '%';
}

// ── Local Simulation Fallback ──────────────────────────────────────────────
function localSimulate(inputs) {
    const { city, pop, traffic, pollution, land } = inputs;
    const t = +traffic, p = +pollution, l = +land, pd = +pop;

    // Score
    const tPen = (t/100)*26, pPen = (p/100)*36;
    const lBonus = l >= 28 && l <= 72 ? 16 : 4;
    const popSc = Math.max(0, Math.min(20, 20 - Math.abs(8500 - pd) / 900));
    const score = Math.max(10, Math.min(98, Math.round(88 - tPen - pPen + lBonus + popSc)));

    const aqiCur  = Math.max(22, Math.round(32 + t*1.6 + p*1.3));
    const aqiProp = Math.max(15, Math.round(aqiCur * 0.67));
    const cNow    = Math.round((pd * t) / 5000 + p * 10);
    const cProp   = Math.round(cNow * 0.62);

    const recs = [];
    if (t > 55) recs.push({ title: 'Smart Road Network Expansion', icon: '🚗', category: 'traffic',
        desc: `Deploy AI-synchronised signal grids. Introduce BRT corridors on ${Math.max(2, Math.round(t/20))} major arterials.`,
        impact: `↓ ${Math.round(t*0.36)}% congestion` });
    if (p > 35) recs.push({ title: 'Green Space & Pollution Mitigation', icon: '🌳', category: 'green',
        desc: `Establish ${Math.max(3, Math.round(p/17))} micro-forest clusters. Install urban tree corridors.`,
        impact: `↓ ${Math.round(p*0.30)}% air pollution` });
    if (t > 45 || pd > 7000) recs.push({ title: 'Public Transport Enhancement', icon: '🚌', category: 'transport',
        desc: 'Introduce electric BRT, extend metro, and deploy e-bike docking every 400 m.',
        impact: `↓ ${Math.round(t*0.22+10)}% vehicle dependency` });
    if (l > 68) recs.push({ title: 'Mixed-Use Zoning Reform', icon: '🏘️', category: 'infrastructure',
        desc: 'Convert mono-use plots to mixed-development with 40% green cover mandates.',
        impact: `↑ ${Math.round(l*0.18)}% walkability` });
    if (pd > 10500) recs.push({ title: 'Vertical Density & Affordable Housing', icon: '🏗️', category: 'infrastructure',
        desc: 'Enable transit-oriented development. 30% affordable housing mandate.',
        impact: `↑ ${Math.min(38, Math.round(pd/570))}% housing capacity` });
    if (recs.length === 0) recs.push({ title: 'Optimise Existing Infrastructure', icon: '✅', category: 'infrastructure',
        desc: 'City parameters are balanced. Focus on predictive maintenance and smart utility networks.',
        impact: '↑ 6-10% efficiency' });

    // Markers
    const coords = CITY_COORDS_LOCAL[city.toLowerCase().trim()];
    const lat = coords?.lat ?? 20, lng = coords?.lng ?? 0;
    const markers = [];
    if (t > 55) for (let i=0;i<3;i++) {
        const a = (i/3)*2*Math.PI;
        markers.push({ lat: lat+0.019*Math.cos(a), lng: lng+0.024*Math.sin(a), type:'road', label:`Road Corridor ${i+1}`, color:'#f59e0b', radius:460 });
    }
    if (p > 35) { const pc = Math.max(3,Math.round(p/17)); for (let i=0;i<pc;i++) {
        const a = (i/pc)*2*Math.PI+0.6;
        markers.push({ lat: lat+0.023*Math.cos(a), lng: lng+0.029*Math.sin(a), type:'park', label:`Green Zone ${String.fromCharCode(65+i)}`, color:'#10b981', radius:390 });
    }}
    if (t > 45 || pd > 7000) for (let i=0;i<3;i++) {
        const a = (i/3)*2*Math.PI+1.2;
        markers.push({ lat: lat+0.014*Math.cos(a), lng: lng+0.017*Math.sin(a), type:'transport', label:`Transit Hub ${i+1}`, color:'#0284c7', radius:270 });
    }

    const trafficR = t > 40 ? Math.round(t*0.36) : 8;
    const airR     = p > 30 ? Math.round(p*0.30) : 5;
    const qol      = Math.min(42, Math.round((t/100+p/100)*23)+8);

    return {
        score, aqi_current: aqiCur, aqi_proposed: aqiProp,
        carbon_current: `${cNow}k tons`, carbon_proposed: `${cProp}k tons`,
        recommendations: recs.slice(0,5),
        impact: { traffic_reduction: trafficR, air_improvement: airR, quality_of_life: qol,
                  cost_estimate: `$${Math.round((pd*t*0.5+p*100)/1000)}M`,
                  timeline: t>70||p>70 ? '18–36 months' : '12–24 months',
                  green_coverage: Math.min(50, Math.round(p*0.31+10)) },
        chart_labels: ['Traffic Load','Air Pollution','Pop. Density','Land Usage'],
        current_data:  [t, Math.min(100,Math.round(p*1.4)), Math.min(100,Math.round(pd/200)), l],
        proposed_data: [Math.max(10,t-Math.round(t*0.36)), Math.max(10,p-Math.round(p*0.30)), Math.min(100,Math.round(pd/200*0.88)), l>68?65:l],
        markers,
        city_coords: coords || { lat: 20, lng: 0, zoom: 3 },
        city_label: city || 'Selected Region',
        summary: `Nexora AI (local mode) found ${recs.length} improvement vectors. Estimated quality-of-life gain: +${qol}%.`,
    };
}

// ── Fetch Analysis ─────────────────────────────────────────────────────────
async function fetchAnalysis(inputs) {
    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(inputs),
            signal: AbortSignal.timeout(6000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
    } catch (err) {
        console.info('Backend unavailable — using local simulation.', err.message);
        return localSimulate(inputs);
    }
}

// ── Dashboard Update ───────────────────────────────────────────────────────
function updateDashboard(data) {
    // Score
    animateScore(data.score);

    // Metrics
    aqiVal.textContent   = data.aqi_current;
    aqiSub.textContent   = `↓ ${data.aqi_current - data.aqi_proposed} after proposals`;
    carbonVal.textContent = data.carbon_proposed;
    carbonSub.textContent = `Down from ${data.carbon_current}`;

    // Summary
    summaryBar.textContent = data.summary;
    summaryBar.classList.add('visible');

    // Map badge
    mapBadge.textContent = data.city_label || 'Analysis Complete';

    // Recommendations
    renderRecs(data.recommendations);

    // Chart
    updateChart(data.chart_labels, data.current_data, data.proposed_data);

    // Map markers
    renderMarkers(data.markers, data.city_coords);

    // Impact panel
    renderImpact(data.impact);

    // Save to history
    Auth.saveHistory({ ...data, inputs: { city: cityInput.value, pop: sliderPop.value, traffic: sliderTraffic.value, pollution: sliderPoll.value, land: sliderLand.value }});
}

// ── Main Generate Flow ─────────────────────────────────────────────────────
async function generateProposal() {
    generateBtn.classList.add('loading');
    generateBtn.disabled = true;

    const inputs = {
        city:       cityInput.value.trim(),
        population: +sliderPop.value,
        traffic:    +sliderTraffic.value,
        pollution:  +sliderPoll.value,
        land_usage: +sliderLand.value,
    };

    // Small artificial delay for UX feel
    await new Promise(r => setTimeout(r, 600));

    const data = await fetchAnalysis(inputs);
    updateDashboard(data);

    generateBtn.classList.remove('loading');
    generateBtn.disabled = false;
}

// ── Live AQI Drift ─────────────────────────────────────────────────────────
function startLiveDrift() {
    setInterval(() => {
        if (aqiVal.textContent !== '--') {
            const cur = parseInt(aqiVal.textContent);
            const shift = Math.random() > 0.5 ? 1 : -1;
            aqiVal.textContent = Math.max(10, cur + shift);
            aqiVal.style.transition = 'color 0.3s';
            aqiVal.style.color = 'var(--cyan)';
            setTimeout(() => (aqiVal.style.color = ''), 400);
        }
    }, 2800);
}

// ── Init ───────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    // Auth
    const user = Auth.getUser();
    if (user) document.getElementById('userName').textContent = user.username;

    // Sliders
    updateDisplays();
    [sliderPop, sliderTraffic, sliderPoll, sliderLand].forEach(s => {
        s.addEventListener('input', () => { cityInput.value = ''; updateDisplays(); });
    });

    // City selector
    cityInput.addEventListener('input', handleCityInput);

    // Generate button
    generateBtn.addEventListener('click', generateProposal);

    // Chart
    initChart();

    // Map (defer one tick so the container has rendered)
    setTimeout(initMap, 100);

    // Live drift
    startLiveDrift();
});
