// Constants 
const NASA_API_KEY      = "bU7WaOFtMVnWeJGvbySkFHQt5WestD49c69xOgQa";
const NASA_APOD_URL     = "https://api.nasa.gov/planetary/apod";
const LAUNCHES_API_URL  = "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/";
 
// State
let planetsData  = [];
let launchesData = [];
 
// Astronomy Picture of the Day
 
async function fetchAndRenderAPOD(date = null) {
    try {
        let url = `${NASA_APOD_URL}?api_key=${NASA_API_KEY}`;
        if (date) url += `&date=${date}`;
 
        const apodData        = await (await fetch(url)).json();
        const imageContainer  = document.getElementById("apod-image-container");
        const loadingSpinner  = document.getElementById("apod-loading");
        const imageElement    = document.getElementById("apod-image");
 
        // Show loading state
        loadingSpinner.classList.remove("hidden");
        imageElement.classList.add("hidden");
        imageElement.src = "";
 
        // Remove old overlay if present
        const existingOverlay = imageContainer.querySelector(".absolute.inset-0");
        if (existingOverlay && existingOverlay !== loadingSpinner)
            existingOverlay.remove();
 
        // Format date for display
        const formattedDate = new Date(apodData.date).toLocaleDateString("en-US", {
            year: "numeric", month: "long", day: "numeric"
        });
 
        // Update date elements
        document.getElementById("apod-date").textContent       = `Astronomy Picture of the Day - ${formattedDate}`;
        document.getElementById("apod-date-detail").innerHTML  = `<i class="far fa-calendar mr-2"></i>${formattedDate}`;
        document.getElementById("apod-date-info").textContent  = formattedDate;
 
        // Update content elements
        document.getElementById("apod-title").textContent       = apodData.title;
        document.getElementById("apod-explanation").textContent = apodData.explanation;
 
        // Update copyright badge
        const copyrightEl = document.getElementById("apod-copyright");
        if (apodData.copyright) {
            copyrightEl.innerHTML = `<i class="fas fa-copyright mr-1"></i>Copyright: ${apodData.copyright.trim()}`;
            copyrightEl.classList.remove("hidden");
        } else {
            copyrightEl.classList.add("hidden");
        }
 
        document.getElementById("apod-media-type").textContent =
            apodData.media_type === "image" ? "Image" : "Video";
 
        if (apodData.media_type === "image") {
            renderAPODImage(apodData, imageContainer, loadingSpinner, imageElement);
        } else if (apodData.media_type === "video") {
            renderAPODVideo(apodData, loadingSpinner, imageContainer);
        }
 
    } catch (error) {
        console.error("Error fetching APOD:", error);
        document.getElementById("apod-loading").innerHTML = `
            <i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i>
            <p class="text-slate-400">Failed to load today's image</p>
            <p class="text-slate-500 text-sm mt-2">Please try again later</p>
        `;
    }
}
 
function renderAPODImage(apodData, imageContainer, loadingSpinner, imageElement) {
    imageElement.src = apodData.url;
    imageElement.alt = apodData.title;
 
    imageElement.onload = () => {
        loadingSpinner.classList.add("hidden");
        imageElement.classList.remove("hidden");
    };
 
    imageElement.onerror = () => {
        loadingSpinner.innerHTML = `
            <i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i>
            <p class="text-slate-400">Failed to load image</p>
        `;
    };
 
    const overlay = document.createElement("div");
    overlay.className = "absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity";
    overlay.innerHTML = `
        <div class="absolute bottom-6 left-6 right-6">
            <a href="${apodData.hdurl || apodData.url}" target="_blank"
               class="block w-full py-3 bg-white/10 backdrop-blur-md rounded-lg font-semibold hover:bg-white/20 transition-colors text-center">
                <i class="fas fa-expand mr-2"></i>View Full Resolution
            </a>
        </div>
    `;
    imageContainer.appendChild(overlay);
}
 
function renderAPODVideo(apodData, loadingSpinner, imageContainer) {
    loadingSpinner.classList.add("hidden");
    imageContainer.innerHTML = `
        <iframe src="${apodData.url}" class="w-full h-full" frameborder="0" allowfullscreen></iframe>
    `;
}
 
// Planets
 
async function fetchAndRenderPlanets() {
    try {
        const response = await fetch("https://solar-system-opendata-proxy.vercel.app/api/planets");
        const json     = await response.json();
        planetsData    = json.bodies.filter(body => body.isPlanet === true);
 
        renderPlanetsGrid();
        renderPlanetsComparisonTable();
 
        const earth = planetsData.find(p => p.englishName.toLowerCase() === "earth");
        if (earth) renderPlanetDetailPanel(earth);
 
    } catch (error) {
        console.error("Error fetching planets data:", error);
        const grid = document.getElementById("planets-grid");
        if (grid) grid.innerHTML = `
            <div class="col-span-full text-center py-8">
                <i class="fas fa-exclamation-triangle text-red-400 text-4xl mb-4"></i>
                <p class="text-slate-400">Failed to load planets data. Please try again later.</p>
            </div>
        `;
    }
}
 
async function fetchAndRenderLaunches() {
    try {
        const response = await fetch(`${LAUNCHES_API_URL}?limit=10`);
        const json     = await response.json();
        launchesData   = json.results;
 
        const launchesCountDesktop = document.getElementById("launches-count");
        const launchesCountMobile  = document.getElementById("launches-count-mobile");
        if (launchesCountDesktop) launchesCountDesktop.textContent = `${launchesData.length} Launches`;
        if (launchesCountMobile)  launchesCountMobile.textContent  = `${launchesData.length}`;
 
        renderFeaturedLaunch();
        renderLaunchesGrid();
 
    } catch (error) {
        console.error("Error fetching launches data:", error);
        const errorHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fas fa-exclamation-triangle text-red-400 text-5xl mb-4"></i>
                <p class="text-slate-400 text-lg">Failed to load launches data</p>
                <p class="text-slate-500 text-sm mt-2">Please try again later</p>
            </div>
        `;
        const featuredEl = document.getElementById("featured-launch");
        const gridEl     = document.getElementById("launches-grid");
        if (featuredEl) featuredEl.innerHTML = errorHTML;
        if (gridEl)     gridEl.innerHTML     = errorHTML;
    }
}
 
// Launches Rendering
 
function renderFeaturedLaunch() {
    const container = document.getElementById("featured-launch");
    if (!container || launchesData.length === 0) return;
 
    const launch         = launchesData[0];
    const launchDate     = new Date(launch.net);
    const daysUntil      = Math.ceil((launchDate - new Date()) / (1000 * 60 * 60 * 24));
    const formattedDate  = launchDate.toLocaleDateString("en-US", {
        weekday: "long", year: "numeric", month: "long", day: "numeric"
    });
    const formattedTime = launchDate.toLocaleTimeString("en-US", {
        hour: "2-digit", minute: "2-digit", timeZone: "UTC"
    }) + " UTC";
 
    const statusColorMap = { Go: "green", Success: "green", TBD: "yellow", Hold: "red", TBC: "yellow" };
    const statusColor    = statusColorMap[launch.status?.abbrev] || "blue";
    const imageUrl       = launch.image?.image_url || launch.rocket?.configuration?.image_url || "";
 
    container.innerHTML = `
        <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
            <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
                <div class="flex flex-col justify-between">
                    <div>
                        <div class="flex items-center gap-3 mb-4">
                            <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                                <i class="fas fa-star"></i>Featured Launch
                            </span>
                            <span class="px-4 py-1.5 bg-${statusColor}-500/20 text-${statusColor}-400 rounded-full text-sm font-semibold">
                                ${launch.status?.abbrev || "TBD"}
                            </span>
                        </div>
                        <h3 class="text-3xl font-bold mb-3 leading-tight">${launch.name}</h3>
                        <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
                            <div class="flex items-center gap-2">
                                <i class="fas fa-building"></i>
                                <span>${launch.launch_service_provider?.name || "Unknown"}</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <i class="fas fa-rocket"></i>
                                <span>${launch.rocket?.configuration?.name || "N/A"}</span>
                            </div>
                        </div>
                        ${daysUntil > 0 ? `
                        <div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">
                            <i class="fas fa-clock text-2xl text-blue-400"></i>
                            <div>
                                <p class="text-2xl font-bold text-blue-400">${daysUntil}</p>
                                <p class="text-xs text-slate-400">Days Until Launch</p>
                            </div>
                        </div>` : ""}
                        <div class="grid xl:grid-cols-2 gap-4 mb-6">
                            <div class="bg-slate-900/50 rounded-xl p-4">
                                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-calendar"></i>Launch Date</p>
                                <p class="font-semibold">${formattedDate}</p>
                            </div>
                            <div class="bg-slate-900/50 rounded-xl p-4">
                                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-clock"></i>Launch Time</p>
                                <p class="font-semibold">${formattedTime}</p>
                            </div>
                            <div class="bg-slate-900/50 rounded-xl p-4">
                                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-map-marker-alt"></i>Location</p>
                                <p class="font-semibold text-sm">${launch.pad?.location?.name || "Unknown"}</p>
                            </div>
                            <div class="bg-slate-900/50 rounded-xl p-4">
                                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-globe"></i>Country</p>
                                <p class="font-semibold">${launch.pad?.location?.country?.name || "Unknown"}</p>
                            </div>
                        </div>
                        <p class="text-slate-300 leading-relaxed mb-6">
                            ${launch.mission?.description || "Mission details will be available closer to launch date."}
                        </p>
                    </div>
                    <div class="flex flex-col md:flex-row gap-3">
                        <button class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
                            <i class="fas fa-info-circle"></i>View Full Details
                        </button>
                        <div class="icons self-end md:self-center">
                            <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                                <i class="far fa-heart"></i>
                            </button>
                            <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                                <i class="fas fa-bell"></i>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="relative">
                    ${imageUrl ? `
                    <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50">
                        <img src="${imageUrl}" alt="${launch.name}" class="w-full h-full object-cover"
                             onerror="this.onerror=null; this.src='./assets/images/launch-placeholder.png';" />
                        <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
                    </div>
                    ` : `
                    <div class="flex items-center justify-center h-full min-h-[400px] bg-slate-900/50 rounded-2xl">
                        <div class="text-center">
                            <i class="fas fa-rocket text-6xl text-slate-700 mb-4"></i>
                            <p class="text-slate-500">No image available</p>
                        </div>
                    </div>
                    `}
                </div>
            </div>
        </div>
    `;
}
 
function renderLaunchesGrid() {
    const grid = document.getElementById("launches-grid");
    if (!grid || launchesData.length === 0) return;
 
    const statusColorMap = { Go: "green", Success: "green", TBD: "yellow", Hold: "red", TBC: "yellow" };
    const upcomingLaunches = launchesData.slice(1, 10);
 
    grid.innerHTML = "";
    for (let i = 0; i < upcomingLaunches.length; i++) {
        const launch        = upcomingLaunches[i];
        const launchDate    = new Date(launch.net);
        const formattedDate = launchDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        const formattedTime = launchDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC";
        const statusColor   = statusColorMap[launch.status?.abbrev] || "blue";
        const thumbnailUrl  = launch.image?.thumbnail_url || "";

        const card = document.createElement("div");
        card.innerHTML = `
            <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
                ${thumbnailUrl ? `
                <div class="relative h-48 overflow-hidden bg-slate-900/50">
                    <img src="${thumbnailUrl}" alt="${launch.name}"
                        class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        onerror="this.onerror=null; this.src='./assets/images/launch-placeholder.png';" />
                    <div class="absolute top-3 right-3">
                        <span class="px-3 py-1 bg-${statusColor}-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
                            ${launch.status?.abbrev || "TBD"}
                        </span>
                    </div>
                </div>
                ` : `
                <div class="relative h-48 bg-slate-900/50 flex items-center justify-center">
                    <i class="fas fa-rocket text-5xl text-slate-700"></i>
                    <div class="absolute top-3 right-3">
                        <span class="px-3 py-1 bg-${statusColor}-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
                            ${launch.status?.abbrev || "TBD"}
                        </span>
                    </div>
                </div>
                `}
                <div class="p-5">
                    <div class="mb-3">
                        <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${launch.name}</h4>
                        <p class="text-sm text-slate-400 flex items-center gap-2">
                            <i class="fas fa-building text-xs"></i>
                            ${launch.launch_service_provider?.name || "Unknown"}
                        </p>
                    </div>
                    <div class="space-y-2 mb-4">
                        <div class="flex items-center gap-2 text-sm"><i class="fas fa-calendar text-slate-500 w-4"></i><span class="text-slate-300">${formattedDate}</span></div>
                        <div class="flex items-center gap-2 text-sm"><i class="fas fa-clock text-slate-500 w-4"></i><span class="text-slate-300">${formattedTime}</span></div>
                        <div class="flex items-center gap-2 text-sm"><i class="fas fa-rocket text-slate-500 w-4"></i><span class="text-slate-300">${launch.rocket?.configuration?.name || "N/A"}</span></div>
                        <div class="flex items-center gap-2 text-sm"><i class="fas fa-map-marker-alt text-slate-500 w-4"></i><span class="text-slate-300 line-clamp-1">${launch.pad?.location?.name || "Unknown"}</span></div>
                    </div>
                    <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
                        <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">Details</button>
                        <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"><i class="far fa-heart"></i></button>
                    </div>
                </div>
            </div>
        `;
        grid.appendChild(card.firstElementChild);
    }
}
 
// Planets Rendering
 
function renderPlanetsGrid() {
    const grid = document.getElementById("planets-grid");
    if (!grid) return;
 
    const planetColors = {
        mercury: "#eab308", venus: "#f97316", earth: "#3b82f6", mars: "#ef4444",
        jupiter: "#fb923c", saturn: "#facc15", uranus: "#06b6d4", neptune: "#2563eb"
    };
    const planetImages = {
        mercury: "./assets/images/mercury.png", venus: "./assets/images/venus.png", earth: "./assets/images/earth.png",
        mars: "./assets/images/mars.png", jupiter: "./assets/images/jupiter.png", saturn: "./assets/images/saturn.png",
        uranus: "./assets/images/uranus.png", neptune: "./assets/images/neptune.png"
    };
 
    grid.innerHTML = "";
    for (let i = 0; i < planetsData.length; i++) {
        const planet     = planetsData[i];
        const name       = planet.englishName.toLowerCase();
        const color      = planetColors[name] || "#64748b";
        const imagePath  = planetImages[name] || "";
        const distanceAU = (planet.semimajorAxis / 149597870.7).toFixed(2);

        const card = document.createElement("div");
        card.innerHTML = `
            <div class="planet-card bg-slate-800/50 border border-slate-700 rounded-2xl p-4 transition-all cursor-pointer group"
                data-planet-id="${planet.id}"
                style="--planet-color: ${color}"
                onmouseover="this.style.borderColor='${color}80'"
                onmouseout="this.style.borderColor='#334155'">
                <div class="relative mb-3 h-24 flex items-center justify-center">
                    <img class="w-20 h-20 object-contain group-hover:scale-110 transition-transform"
                        src="${imagePath}" alt="${planet.englishName}" />
                </div>
                <h4 class="font-semibold text-center text-sm">${planet.englishName}</h4>
                <p class="text-xs text-slate-400 text-center">${distanceAU} AU</p>
            </div>
        `;
        grid.appendChild(card.firstElementChild);
    }
    
    const cards = document.querySelectorAll(".planet-card");
    for (let i = 0; i < cards.length; i++) {
        cards[i].addEventListener("click", function () {
            let planet = null;
            for (let j = 0; j < planetsData.length; j++) {
                if (planetsData[j].id === this.dataset.planetId) {
                    planet = planetsData[j];
                    break;
                }
            }
            if (planet) renderPlanetDetailPanel(planet);
        });
    }
}
 
function renderPlanetsComparisonTable() {
    const tbody = document.getElementById("planet-comparison-tbody");
    if (!tbody) return;
 
    const planetColors = {
        mercury: "#6b7280", venus: "#fb923c", earth: "#3b82f6", mars: "#ef4444",
        jupiter: "#fdba74", saturn: "#fde047", uranus: "#22d3ee", neptune: "#2563eb"
    };
 
    const earthData  = planetsData.find(p => p.englishName.toLowerCase() === "earth");
    const earthMass  = earthData?.mass;
    const earthMassKg = earthMass ? earthMass.massValue * Math.pow(10, earthMass.massExponent) : 1;
 
    tbody.innerHTML = planetsData.map((planet) => {
        const name        = planet.englishName.toLowerCase();
        const color       = planetColors[name] || "slate-500";
        const distanceAU  = (planet.semimajorAxis / 149597870.7).toFixed(2);
        const diameterKm  = (planet.meanRadius * 2).toFixed(0);
        const massRatio   = ((planet.mass ? planet.mass.massValue * Math.pow(10, planet.mass.massExponent) : 0) / earthMassKg).toFixed(3);
        const moonCount   = planet.moons ? planet.moons.length : 0;
 
        let orbitalPeriod = planet.sideralOrbit.toFixed(0);
        orbitalPeriod = planet.sideralOrbit > 365
            ? `${(planet.sideralOrbit / 365.25).toFixed(1)} years`
            : `${orbitalPeriod} days`;
 
        let planetType     = "Terrestrial";
        let typeBgColor    = "#f9731680";
        let typeTextColor  = "#fb923c";
        if (["jupiter", "saturn"].includes(name)) {
            planetType = "Gas Giant"; typeBgColor = "#a855f780"; typeTextColor = "#c084fc";
        } else if (["uranus", "neptune"].includes(name)) {
            planetType = "Ice Giant"; typeBgColor = "#3b82f680"; typeTextColor = "#60a5fa";
        }
 
        return `
            <tr class="${name === "earth" ? "hover:bg-slate-800/30 transition-colors bg-blue-500/5" : "hover:bg-slate-800/30 transition-colors"}">
                <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">
                    <div class="flex items-center space-x-2 md:space-x-3">
                        <div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color: ${color}"></div>
                        <span class="font-semibold text-sm md:text-base whitespace-nowrap">${planet.englishName}</span>
                    </div>
                </td>
                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${distanceAU}</td>
                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${parseInt(diameterKm).toLocaleString()}</td>
                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${massRatio}</td>
                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${orbitalPeriod}</td>
                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${moonCount}</td>
                <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
                    <span class="px-2 py-1 rounded text-xs" style="background-color: ${typeBgColor}; color: ${typeTextColor}">
                        ${planetType}
                    </span>
                </td>
            </tr>
        `;
    }).join("");
}
 
function renderPlanetDetailPanel(planet) {
    const name       = planet.englishName.toLowerCase();
    const imagePaths = {
        mercury: "./assets/images/mercury.png", venus: "./assets/images/venus.png", earth: "./assets/images/earth.png",
        mars: "./assets/images/mars.png", jupiter: "./assets/images/jupiter.png", saturn: "./assets/images/saturn.png",
        uranus: "./assets/images/uranus.png", neptune: "./assets/images/neptune.png"
    };
 
    // Image
    const detailImage = document.getElementById("planet-detail-image");
    if (detailImage) { detailImage.src = imagePaths[name] || ""; detailImage.alt = planet.englishName; }
 
    // Name & description
    const detailName = document.getElementById("planet-detail-name");
    if (detailName) detailName.textContent = planet.englishName;
 
    const detailDescription = document.getElementById("planet-detail-description");
    if (detailDescription) detailDescription.textContent = getPlanetDescription(planet);
 
    // Core stats
    const setTextContent = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
 
    setTextContent("planet-distance",       `${(planet.semimajorAxis / 1e6).toFixed(1)}M km`);
    setTextContent("planet-radius",         `${planet.meanRadius?.toFixed(0) ?? "N/A"} km`);
    setTextContent("planet-mass",           planet.mass ? `${planet.mass.massValue} × 10^${planet.mass.massExponent} kg` : "N/A");
    setTextContent("planet-density",        planet.density ? `${planet.density.toFixed(2)} g/cm³` : "N/A");
    setTextContent("planet-orbital-period", planet.sideralOrbit ? `${planet.sideralOrbit.toFixed(2)} days` : "N/A");
    setTextContent("planet-rotation",       planet.sideralRotation ? `${planet.sideralRotation.toFixed(2)} hours` : "N/A");
    setTextContent("planet-moons",          planet.moons ? planet.moons.length : 0);
    setTextContent("planet-gravity",        planet.gravity ? `${planet.gravity.toFixed(2)} m/s²` : "N/A");
 
    // Discovery info
    setTextContent("planet-discoverer",     planet.discoveredBy || "Known since antiquity");
    setTextContent("planet-discovery-date", planet.discoveryDate || "Ancient times");
    setTextContent("planet-body-type",      planet.bodyType || "Planet");
    setTextContent("planet-volume",         planet.vol ? `${planet.vol.volValue} × 10^${planet.vol.volExponent} km³` : "N/A");
 
    // Orbital details
    setTextContent("planet-perihelion",   planet.perihelion  ? `${(planet.perihelion / 1e6).toFixed(1)}M km` : "N/A");
    setTextContent("planet-aphelion",     planet.aphelion    ? `${(planet.aphelion / 1e6).toFixed(1)}M km`   : "N/A");
    setTextContent("planet-eccentricity", planet.eccentricity ? planet.eccentricity.toFixed(5) : "N/A");
    setTextContent("planet-inclination",  planet.inclination  ? `${planet.inclination.toFixed(2)}°`  : "N/A");
    setTextContent("planet-axial-tilt",   planet.axialTilt    ? `${planet.axialTilt.toFixed(2)}°`    : "N/A");
    setTextContent("planet-temp",         planet.avgTemp      ? `${planet.avgTemp}°C`                 : "N/A");
    setTextContent("planet-escape",       planet.escape       ? `${(planet.escape / 1e3).toFixed(2)} km/s` : "N/A");
 
    // Quick facts list
    const factsEl = document.getElementById("planet-facts");
    if (factsEl) {
        const facts = getPlanetQuickFacts(planet);
        factsEl.innerHTML = facts.map(fact => `
            <li class="flex items-start">
                <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                <span class="text-slate-300">${fact}</span>
            </li>
        `).join("");
    }
}
 
// Planet Data Helpers
 
function getPlanetDescription(planet) {
    const descriptions = {
        earth:   "Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 29% of Earth's surface is land consisting of continents and islands. The remaining 71% is covered with water.",
        mars:    'Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System. Named after the Roman god of war, it is often referred to as the "Red Planet" due to its reddish appearance.',
        jupiter: "Jupiter is the fifth planet from the Sun and the largest in the Solar System. It is a gas giant with a mass one-thousandth that of the Sun, but two-and-a-half times that of all the other planets combined.",
        saturn:  "Saturn is the sixth planet from the Sun and the second-largest in the Solar System. It is a gas giant with an average radius about nine times that of Earth, and is best known for its extensive ring system.",
        venus:   "Venus is the second planet from the Sun. It is named after the Roman goddess of love and beauty. As the second-brightest natural object in the night sky after the Moon, Venus can cast shadows.",
        mercury: "Mercury is the smallest planet in the Solar System and the closest to the Sun. Its orbit around the Sun takes 87.97 Earth days, the shortest of all the planets in the Solar System.",
        uranus:  "Uranus is the seventh planet from the Sun. It has the third-largest planetary radius and fourth-largest planetary mass in the Solar System. Uranus is unique in that it rotates on its side.",
        neptune: "Neptune is the eighth and farthest known planet from the Sun in the Solar System. It is the fourth-largest planet by diameter and the third-most-massive planet."
    };
    return descriptions[planet.englishName.toLowerCase()]
        || `${planet.englishName} is a fascinating celestial body in our Solar System with unique characteristics.`;
}
 
function getPlanetQuickFacts(planet) {
    const facts = [];
    if (planet.mass)    facts.push(`Mass: ${planet.mass.massValue} × 10^${planet.mass.massExponent} kg`);
    if (planet.gravity) facts.push(`Surface gravity: ${planet.gravity} m/s²`);
    if (planet.density) facts.push(`Density: ${planet.density} g/cm³`);
    if (planet.axialTilt) facts.push(`Axial tilt: ${planet.axialTilt}°`);
    if (planet.discoveredBy) facts.push(`Discovered by: ${planet.discoveredBy}`);
    if (facts.length < 3) {
        facts.push(`Mean radius: ${planet.meanRadius.toFixed(0)} km`);
        if (planet.moons) facts.push(`Has ${planet.moons.length} moon(s)`);
    }
    return facts.slice(0, 4);
}
 
// APOD Date Controls
 
function initAPODDateControls() {
    const dateInput = document.getElementById("apod-date-input");
    if (!dateInput) { console.error("Date input not found"); return; }
 
    const dateWrapper  = dateInput.closest(".date-input-wrapper");
    const loadDateBtn  = document.getElementById("load-date-btn");
    const todayBtn     = document.getElementById("today-apod-btn");
 
    if (!dateWrapper || !loadDateBtn || !todayBtn) {
        console.error("Date input elements not found", { dateWrapper, loadDateBtn, todayBtn });
        return;
    }
 
    const todayString = formatDateToISO(new Date());
    dateInput.max   = todayString;
    dateInput.value = todayString;
    updateDatePickerLabel(dateWrapper, todayString);
 
    dateInput.addEventListener("change", () => updateDatePickerLabel(dateWrapper, dateInput.value));
 
    loadDateBtn.addEventListener("click", () => {
        if (dateInput.value) fetchAndRenderAPOD(dateInput.value);
    });
 
    todayBtn.addEventListener("click", () => {
        dateInput.value = todayString;
        updateDatePickerLabel(dateWrapper, todayString);
        fetchAndRenderAPOD(null);
    });
 
    dateInput.addEventListener("keypress", e => {
        if (e.key === "Enter" && dateInput.value) fetchAndRenderAPOD(dateInput.value);
    });
}
 
function updateDatePickerLabel(wrapper, dateString) {
    if (dateString) {
        const label = new Date(dateString + "T00:00:00").toLocaleDateString("en-US", {
            year: "numeric", month: "short", day: "numeric"
        });
        wrapper.setAttribute("data-date", label);
    } else {
        wrapper.setAttribute("data-date", "Select a date");
    }
}
 
function formatDateToISO(date) {
    const year  = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day   = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}
 
// Navigation 
function initNavigation() {
    const navLinks = document.querySelectorAll(".nav-link");
    const appSections = document.querySelectorAll(".app-section");

    function showSection(sectionName) {

        for (let i = 0; i < appSections.length; i++) {
            appSections[i].classList.add("hidden");
        }

        const selectedSections = document.querySelectorAll(`[data-section="${sectionName}"]`);

        for (let i = 0; i < selectedSections.length; i++) {
            selectedSections[i].classList.remove("hidden");
        }

        for (let i = 0; i < navLinks.length; i++) {
            if (navLinks[i].dataset.section === sectionName) {
                navLinks[i].classList.remove("text-slate-300", "hover:bg-slate-800");
                navLinks[i].classList.add("bg-blue-500/10", "text-blue-400");
            } else {
                navLinks[i].classList.remove("bg-blue-500/10", "text-blue-400");
                navLinks[i].classList.add("text-slate-300", "hover:bg-slate-800");
            }
        }

        window.scrollTo(0, 0);
    }

    for (let i = 0; i < navLinks.length; i++) {
        navLinks[i].addEventListener("click", function (e) {
            e.preventDefault();
            showSection(this.dataset.section);
            closeSidebar();
        });
    }

    showSection("today-in-space");
}

// Sidebar
function initSidebar() {
    const sidebar       = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebar-toggle");
    let overlay = null;
 
    if (!sidebar || !sidebarToggle) return;
 
    function openSidebar() {
        sidebar.classList.add("sidebar-open");
        if (!overlay) {
            overlay = document.createElement("div");
            overlay.className = "sidebar-overlay";
            overlay.addEventListener("click", closeSidebar);
            document.body.appendChild(overlay);
        }
    }
 
    function closeSidebar() {
        sidebar.classList.remove("sidebar-open");
        if (overlay) { overlay.remove(); overlay = null; }
    }
 
    sidebarToggle.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        sidebar.classList.contains("sidebar-open") ? closeSidebar() : openSidebar();
    });
 
    window.closeSidebar = closeSidebar;
}
 

window.addEventListener("load", function () {
    initNavigation();
    initSidebar();
    initAPODDateControls();
    fetchAndRenderAPOD();       
    fetchAndRenderPlanets();
    fetchAndRenderLaunches();
});