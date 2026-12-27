
console.log("FreshGuide Campus Map Loaded");

// ============================================================
// 1. PROJECT CONFIGURATION
// ============================================================

const universityname = "Jimma Institute of Technology";
const projectname = "FreshGuide";

const ROUTING_API = "https://valhalla1.openstreetmap.de/route";


// ============================================================
// 2. CAMPUS BUILDING DATA
// ============================================================

const buildings = [
    {
        name: "Main Library",
        category: "Academic",
        description: "Main university library.",
        lat: 7.689021994444149,
        lng: 36.81985519893943,
        verified: false
    },
    {
        name: "Administration",
        category: "Administrative",
        description: "University administration building.",
        lat: 7.687963137481732,
        lng: 36.82039099400505,
        verified: false
    },
    {
        name: "Student Cafeteria",
        category: "Student Services",
        description: "Student dining facility.",
        lat: 7.696534806662737,
        lng: 36.8149593235484,
        verified: false
    },
    {
        name: "Varneron Hall",
        category: "Student Services",
        description: "Student facility.",
        lat: 7.69161176953985,
        lng: 36.81779754987423,
        verified: false
    },
    {
        name: "JIT Stadium",
        category: "Sports",
        description: "University sports field.",
        lat: 7.68801300537483,
        lng: 36.814995034365424,
        verified: false
    },
    {
        name: "Clinic",
        category: "Student Services",
        description: "Campus health facility.",
        lat: 7.694946304431964,
        lng: 36.815848517752954,
        verified: false
    },
    {
        name: "ሙዝ-በር",
        category: "Navigation",
        description: "Campus entrance.",
        lat: 7.694860650658741,
        lng: 36.816487993249574,
        verified: false
    },
    {
        name: "ZONE-1",
        category: "Dorm",
        description: "Male students' dormitory.",
        lat: 7.694130582636551,
        lng: 36.81605474104552,
        verified: false
    },
    {
        name: "ZONE-1",
        category: "Dorm",
        description: "Female students' dormitory.",
        lat: 7.693159808731333,
        lng: 36.81670645887856,
        verified: false
    },
    {
        name: "ZONE-3",
        category: "Dorm",
        description: "Student dormitory.",
        lat: 7.693713985019519,
        lng: 36.815237230167085,
        verified: false
    },
    {
        name: "ZONE-2",
        category: "Dorm",
        description: "Student dormitory.",
        lat: 7.692667589434124,
        lng: 36.81591800752201,
        verified: false
    },
    {
        name: "ZONE-2",
        category: "Dorm",
        description: "Student dormitory.",
        lat: 7.692919644264398,
        lng: 36.815116238437376,
        verified: false
    },
    {
        name: "RAMA",
        category: "Student Services",
        description: "Campus student facility.",
        lat: 7.6907010691631745,
        lng: 36.81843756366003,
        verified: false
    },
    {
        name: "Architecture/Aerospace/Material Science",
        category: "Academic",
        description: "Academic department buildings.",
        lat: 7.689722180700466,
        lng: 36.81752521104286,
        verified: false
    },
    {
        name: "Farm",
        category: "University Property",
        description: "University farm area.",
        lat: 7.690017865191198,
        lng: 36.81235632851902,
        verified: false
    },
    {
        name: "ቆሎ-በር",
        category: "Navigation",
        description: "Campus entrance.",
        lat: 7.690633546551836,
        lng: 36.81917434845222,
        verified: false
    }
];


// ============================================================
// 3. HTML ELEMENTS
// ============================================================

const mapElement = document.getElementById("campusMap");

const mapZoomToggle = document.getElementById("mapZoomToggle");
const resetMapButton = document.getElementById("resetMap");
const recenterMapButton = document.getElementById("recenterMap");
const myLocationButton = document.getElementById("myLocation");

const locationStatus = document.getElementById("locationStatus");

const searchInput = document.getElementById("searchInput");
const buildingList = document.getElementById("buildingList");

const filterButtons = document.querySelectorAll(".filter-btn");

const destinationSearch = document.getElementById("destinationSearch");
const destinationSuggestions =
    document.getElementById("destinationSuggestions");

const selectedDestinationElement =
    document.getElementById("selectedDestination");

const startNavigationButton =
    document.getElementById("startNavigation");

const stopNavigationButton =
    document.getElementById("stopNavigation");

const routeInformation =
    document.getElementById("routeInformation") ||
    document.getElementById("routeInfo");

const routeStatus = document.getElementById("routeStatus");
const routeDistance = document.getElementById("routeDistance");
const routeDuration = document.getElementById("routeDuration");
const routeInstruction = document.getElementById("routeInstruction");


// ============================================================
// 4. CHECK REQUIRED LIBRARIES
// ============================================================

if (!mapElement) {
    throw new Error("The #campusMap element was not found in HTML.");
}

if (typeof L === "undefined") {
    throw new Error("Leaflet was not loaded before campus-map.js.");
}


// ============================================================
// 5. APPLICATION STATE
// ============================================================

let selectedCategory = "all";
let selectedBuildingIndex = null;
let selectedDestination = null;

let currentPosition = null;
let gpsWatchId = null;

let userMarker = null;
let accuracyCircle = null;

let mapLocked = false;

let navigationActive = false;
let firstRouteLoaded = false;

let routeLayer = null;
let routeRequestController = null;
let routeRequestInProgress = false;
let routeRequestNumber = 0;

let lastRouteOrigin = null;
let lastRouteAttemptTime = 0;


// ============================================================
// 6. MAP CREATION
// ============================================================

const map = L.map("campusMap", {
    center: [7.6925, 36.8170],
    zoom: 16,
    minZoom: 13,
    maxZoom: 19,
    scrollWheelZoom: true,
    dragging: true,
    doubleClickZoom: true,
    touchZoom: true,
    boxZoom: true,
    keyboard: true
});


// ============================================================
// 7. SATELLITE MAP LAYER
// ============================================================

const satelliteLayer = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
        attribution: "Tiles © Esri",
        maxZoom: 19,
        maxNativeZoom: 18
    }
).addTo(map);

satelliteLayer.on("tileerror", function(error) {
    console.warn("Satellite imagery tile unavailable:", error);
});


// ============================================================
// 8. MARKER DESIGN
// ============================================================

const markerStyles = document.createElement("style");

markerStyles.textContent = `

    .fg-building-pin {
        position: relative;
        width: 18px;
        height: 18px;
        background: var(--pin-color);
        border: 2px solid white;
        border-radius: 50% 50% 50% 3px;
        transform: rotate(-45deg);
        box-shadow: 0 2px 5px rgba(0,0,0,0.35);
    }

    .fg-building-pin span {
        position: absolute;
        width: 5px;
        height: 5px;
        background: white;
        border-radius: 50%;
        top: 4.5px;
        left: 4.5px;
    }

    .freshguide-user-marker {
        background: transparent;
        border: none;
    }

    .fg-user-location {
        position: relative;
        width: 32px;
        height: 42px;
    }

    .fg-user-pulse {
        position: absolute;
        width: 34px;
        height: 34px;
        top: 2px;
        left: -1px;
        border-radius: 50%;
        background: rgba(22,136,248,0.22);
        animation: fgLocationPulse 1.8s infinite;
    }

    .fg-user-pin {
        position: absolute;
        width: 19px;
        height: 19px;
        top: 5px;
        left: 7px;
        background: #1688F8;
        border: 3px solid white;
        border-radius: 50% 50% 50% 3px;
        transform: rotate(-45deg);
        box-shadow: 0 2px 8px rgba(0,0,0,0.45);
        z-index: 2;
    }

    .fg-user-pin::after {
        content: "";
        position: absolute;
        width: 5px;
        height: 5px;
        top: 4px;
        left: 4px;
        background: white;
        border-radius: 50%;
    }

    @keyframes fgLocationPulse {
        0% {
            transform: scale(0.65);
            opacity: 0.8;
        }
        70% {
            transform: scale(1.65);
            opacity: 0.05;
        }
        100% {
            transform: scale(1.65);
            opacity: 0;
        }
    }

    .route-instruction-list {
        padding-left: 24px;
    }

    .route-instruction-list li {
        margin-bottom: 10px;
        line-height: 1.5;
    }

    #startNavigation.navigation-ready {
        background: #16a34a !important;
        color: white !important;
        opacity: 1 !important;
        cursor: pointer !important;
    }

    #startNavigation.navigation-ready:hover {
        background: #15803d !important;
    }

    #startNavigation.navigation-disabled {
        background: #9ca3af !important;
        color: white !important;
        opacity: 0.7 !important;
        cursor: not-allowed !important;
    }

    #startNavigation:disabled {
        pointer-events: none;
    }

`;

document.head.appendChild(markerStyles);


// ============================================================
// 9. BUILDING MARKER COLORS
// ============================================================

function getMarkerColor(category) {

    const colors = {
        "Academic": "#2563eb",
        "Administrative": "#9333ea",
        "Student Services": "#059669",
        "Sports": "#ea580c",
        "Dorm": "#0891b2",
        "Navigation": "#dc2626",
        "University Property": "#64748b"
    };

    return colors[category] || "#173653";
}


// ============================================================
// 10. BUILDING MARKER ICON
// ============================================================

function createBuildingIcon(building) {

    const color = getMarkerColor(building.category);

    return L.divIcon({
        className: "freshguide-building-marker",
        html: `
            <div class="fg-building-pin" style="--pin-color:${color}">
                <span></span>
            </div>
        `,
        iconSize: [20, 26],
        iconAnchor: [10, 24],
        popupAnchor: [0, -23]
    });

}


// ============================================================
// 11. CREATE ALL BUILDING MARKERS
// ============================================================

const allMarkers = L.featureGroup().addTo(map);
const markers = [];

buildings.forEach(function(building, index) {

    const marker = L.marker(
        [building.lat, building.lng],
        {
            icon: createBuildingIcon(building),
            title: building.name,
            keyboard: true
        }
    );

    const popup = document.createElement("div");

    const heading = document.createElement("h3");
    heading.textContent = building.name;

    const description = document.createElement("p");
    description.textContent = building.description;

    const category = document.createElement("small");
    category.textContent = building.category;

    popup.append(heading, description, category);

    marker.bindPopup(popup);

    marker.addTo(allMarkers);

    markers[index] = marker;

});


// ============================================================
// 12. SHOW ENTIRE CAMPUS
// ============================================================

function showEntireCampus() {

    if (!allMarkers.getLayers().length) return;

    map.flyToBounds(allMarkers.getBounds(), {
        padding: [50, 50],
        maxZoom: 17,
        duration: 1.5
    });

}

if (resetMapButton) {

    resetMapButton.addEventListener("click", function(event) {
        event.preventDefault();
        showEntireCampus();
    });

}


// ============================================================
// 13. MAP LOCK / UNLOCK
// ============================================================

function updateMapLock() {

    if (!mapZoomToggle) return;

    const toggleText =
        mapZoomToggle.querySelector(".map-toggle-text");

    if (mapLocked) {

        map.dragging.disable();
        map.scrollWheelZoom.disable();
        map.doubleClickZoom.disable();
        map.touchZoom.disable();
        map.boxZoom.disable();
        map.keyboard.disable();

        mapZoomToggle.classList.add("locked");

        if (toggleText) {
            toggleText.textContent = "Locked";
        }

        mapZoomToggle.setAttribute("aria-pressed", "true");

    } else {

        map.dragging.enable();
        map.scrollWheelZoom.enable();
        map.doubleClickZoom.enable();
        map.touchZoom.enable();
        map.boxZoom.enable();
        map.keyboard.enable();

        mapZoomToggle.classList.remove("locked");

        if (toggleText) {
            toggleText.textContent = "Unlocked";
        }

        mapZoomToggle.setAttribute("aria-pressed", "false");

    }

}

if (mapZoomToggle) {

    updateMapLock();

    mapZoomToggle.addEventListener("click", function(event) {

        event.preventDefault();

        mapLocked = !mapLocked;

        updateMapLock();

    });

}


// ============================================================
// 14. TEXT NORMALIZATION
// ============================================================

function normalizeText(value) {

    return String(value)
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "");

}

function normalizeCategory(value) {

    return String(value)
        .toLowerCase()
        .trim()
        .replace(/\s+/g, " ");

}


// ============================================================
// 15. BUILDING FILTERING
// ============================================================

function getFilteredBuildings() {

    const searchValue = searchInput
        ? normalizeText(searchInput.value)
        : "";

    return buildings.filter(function(building) {

        const matchesSearch =
            normalizeText(building.name).includes(searchValue) ||
            normalizeText(building.category).includes(searchValue) ||
            normalizeText(building.description).includes(searchValue);

        const matchesCategory =
            selectedCategory === "all" ||
            normalizeCategory(building.category) === selectedCategory;

        return matchesSearch && matchesCategory;

    });

}


// ============================================================
// 16. DISPLAY BUILDING CARDS
// ============================================================

function displayBuildings(buildingArray) {

    if (!buildingList) return;

    buildingList.innerHTML = "";

    if (buildingArray.length === 0) {

        const empty = document.createElement("p");
        empty.textContent = "No matching campus locations found.";

        buildingList.appendChild(empty);

        return;

    }

    buildingArray.forEach(function(building) {

        const index = buildings.indexOf(building);

        const card = document.createElement("div");

        card.className = "facility-card building-card";
        card.dataset.buildingIndex = index;

        if (selectedBuildingIndex === index) {
            card.classList.add("selected");
        }

        const heading = document.createElement("h3");
        heading.textContent = building.name;

        const description = document.createElement("p");
        description.textContent = building.description;

        const category = document.createElement("span");
        category.textContent = building.category;

        card.append(heading, description, category);

        card.addEventListener("click", function() {
            selectBuilding(index);
        });

        buildingList.appendChild(card);

    });

}


// ============================================================
// 17. UPDATE NAVIGATION BUTTON STATE
// ============================================================

function updateNavigationButton() {

    if (!startNavigationButton) return;

    const hasDestination = selectedDestination !== null;
    const hasLocation = currentPosition !== null;

    const ready = hasDestination && hasLocation;

    startNavigationButton.disabled = !ready;

    startNavigationButton.classList.toggle(
        "navigation-ready",
        ready
    );

    startNavigationButton.classList.toggle(
        "navigation-disabled",
        !ready
    );

    if (!hasDestination) {

        startNavigationButton.textContent =
            "Select a Destination";

    } else if (!hasLocation) {

        startNavigationButton.textContent =
            "Waiting for Your Location";

    } else {

        startNavigationButton.textContent =
            "Start Navigation";

    }

}


// ============================================================
// 18. SELECT A BUILDING
// ============================================================

function selectBuilding(index) {

    const building = buildings[index];

    if (!building) return;

    selectedBuildingIndex = index;

    selectedDestination = {
        building: building,
        index: index
    };

    displayBuildings(getFilteredBuildings());

    if (destinationSearch) {
        destinationSearch.value = building.name;
    }

    if (selectedDestinationElement) {
        selectedDestinationElement.textContent = building.name;
    }

    if (destinationSuggestions) {
        destinationSuggestions.innerHTML = "";
    }

    map.flyTo(
        [building.lat, building.lng],
        18,
        { duration: 1.2 }
    );

    markers[index].openPopup();

    // Update the button immediately.
    updateNavigationButton();

    // Automatically request GPS after a destination is selected.
    // This is what allows the button to turn green when GPS arrives.

    if (!currentPosition) {
        startGPS();
    }

    // If the user changes destination during navigation,
    // calculate a new route.

    if (navigationActive && currentPosition) {

        lastRouteOrigin = null;

        requestWalkingRoute(true);

    }

}


// ============================================================
// 19. BUILDING SEARCH
// ============================================================

if (searchInput) {

    searchInput.addEventListener("input", function() {

        displayBuildings(getFilteredBuildings());

    });

}


// ============================================================
// 20. CATEGORY FILTER BUTTONS
// ============================================================

filterButtons.forEach(function(button) {

    button.addEventListener("click", function(event) {

        event.preventDefault();

        filterButtons.forEach(function(item) {
            item.classList.remove("active");
        });

        button.classList.add("active");

        const categoryValue =
            button.dataset.filter ||
            button.dataset.category ||
            button.textContent;

        selectedCategory = normalizeCategory(categoryValue);

        if (selectedCategory === "all") {
            selectedCategory = "all";
        }

        displayBuildings(getFilteredBuildings());

    });

});


// ============================================================
// 21. DESTINATION SEARCH
// ============================================================

function searchDestinations() {

    if (!destinationSearch || !destinationSuggestions) return;

    const query = normalizeText(destinationSearch.value);

    destinationSuggestions.innerHTML = "";

    if (!query) return;

    const results = buildings
        .map(function(building, index) {
            return { building, index };
        })
        .filter(function(item) {

            return (
                normalizeText(item.building.name).includes(query) ||
                normalizeText(item.building.category).includes(query)
            );

        })
        .slice(0, 8);

    if (results.length === 0) {

        const empty = document.createElement("p");
        empty.textContent = "No matching destinations.";

        destinationSuggestions.appendChild(empty);

        return;

    }

    results.forEach(function(item) {

        const suggestion = document.createElement("button");

        suggestion.type = "button";
        suggestion.className = "destination-suggestion";

        suggestion.textContent =
            item.building.name + " — " + item.building.category;

        suggestion.addEventListener("click", function() {
            selectBuilding(item.index);
        });

        destinationSuggestions.appendChild(suggestion);

    });

}


if (destinationSearch) {

    destinationSearch.addEventListener("input", function() {

        selectedDestination = null;
        selectedBuildingIndex = null;

        if (selectedDestinationElement) {
            selectedDestinationElement.textContent =
                "No destination selected";
        }

        updateNavigationButton();

        searchDestinations();

    });

}


// ============================================================
// 22. LOCATION STATUS
// ============================================================

function updateLocationStatus(message) {

    if (locationStatus) {
        locationStatus.textContent = message;
    }

}

function updateRouteStatus(message) {

    if (routeStatus) {
        routeStatus.textContent = message;
    }

}


// ============================================================
// 23. USER LOCATION ICON
// ============================================================

const userLocationIcon = L.divIcon({

    className: "freshguide-user-marker",

    html: `
        <div class="fg-user-location">
            <div class="fg-user-pulse"></div>
            <div class="fg-user-pin"></div>
        </div>
    `,

    iconSize: [32, 42],
    iconAnchor: [16, 21]

});


// ============================================================
// 24. GPS TRACKING
// ============================================================

function startGPS() {

    if (!navigator.geolocation) {

        updateLocationStatus(
            "Your browser does not support GPS."
        );

        return;

    }

    if (gpsWatchId !== null) {
        return;
    }

    updateLocationStatus("Finding your current location...");

    gpsWatchId = navigator.geolocation.watchPosition(

        function(position) {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            const accuracy = position.coords.accuracy;

            currentPosition = {
                lat: latitude,
                lng: longitude,
                accuracy: accuracy
            };

            const positionArray = [latitude, longitude];

            // Create or update the user's blue marker.

            if (!userMarker) {

                userMarker = L.marker(positionArray, {

                    icon: userLocationIcon,
                    zIndexOffset: 2000,
                    interactive: true

                }).addTo(map);

                userMarker.bindPopup("Your current location");

            } else {

                userMarker.setLatLng(positionArray);

            }

            // GPS accuracy circle.

            if (!accuracyCircle) {

                accuracyCircle = L.circle(positionArray, {

                    radius: accuracy,
                    color: "#1688F8",
                    fillColor: "#1688F8",
                    fillOpacity: 0.10,
                    weight: 1

                }).addTo(map);

            } else {

                accuracyCircle.setLatLng(positionArray);
                accuracyCircle.setRadius(accuracy);

            }

            updateLocationStatus(
                "Location found • Accuracy: " +
                Math.round(accuracy) + " m"
            );

            // This is the important part:
            // GPS has arrived, so update the navigation button.

            updateNavigationButton();

            // If navigation is running, check arrival and refresh route.

            if (navigationActive && selectedDestination) {

                checkArrival();

                requestWalkingRoute();

            }

        },

        function(error) {

            console.error("GPS error:", error);

            const errors = {
                1: "Location permission denied. Allow location access.",
                2: "Your location is currently unavailable.",
                3: "GPS timed out. Trying again..."
            };

            updateLocationStatus(
                errors[error.code] || "Unable to get your location."
            );

            if (error.code === 1) {

                stopGPS();

                updateNavigationButton();

            }

        },

        {
            enableHighAccuracy: true,
            maximumAge: 3000,
            timeout: 20000
        }

    );

}


// ============================================================
// 25. STOP GPS
// ============================================================

function stopGPS() {

    if (gpsWatchId !== null) {

        navigator.geolocation.clearWatch(gpsWatchId);

        gpsWatchId = null;

    }

}


// ============================================================
// 26. RECENTER MAP ON USER
// ============================================================

function recenterOnUser() {

    if (!currentPosition) {

        startGPS();

        updateLocationStatus("Waiting for GPS location...");

        return;

    }

    map.flyTo(
        [currentPosition.lat, currentPosition.lng],
        18,
        { duration: 1.2 }
    );

    if (userMarker) {
        userMarker.openPopup();
    }

}

if (myLocationButton) {

    myLocationButton.addEventListener("click", function(event) {

        event.preventDefault();

        if (!currentPosition) {
            startGPS();
        }

        recenterOnUser();

    });

}

if (recenterMapButton) {

    recenterMapButton.addEventListener("click", function(event) {

        event.preventDefault();

        recenterOnUser();

    });

}


// ============================================================
// 27. DISTANCE CALCULATION
// ============================================================

function calculateDistance(start, destination) {

    return L.latLng(
        start.lat,
        start.lng
    ).distanceTo(
        L.latLng(
            destination.lat,
            destination.lng
        )
    );

}


// ============================================================
// 28. DECODE ROUTE POLYLINE
// ============================================================

function decodePolyline(encoded, precision = 6) {

    let index = 0;
    let latitude = 0;
    let longitude = 0;

    const coordinates = [];
    const factor = Math.pow(10, precision);

    while (index < encoded.length) {

        let result = 0;
        let shift = 0;
        let byte;

        do {

            byte = encoded.charCodeAt(index++) - 63;

            result |= (byte & 0x1f) << shift;

            shift += 5;

        } while (byte >= 0x20);

        const latitudeChange =
            result & 1
                ? ~(result >> 1)
                : result >> 1;

        latitude += latitudeChange;

        result = 0;
        shift = 0;

        do {

            byte = encoded.charCodeAt(index++) - 63;

            result |= (byte & 0x1f) << shift;

            shift += 5;

        } while (byte >= 0x20);

        const longitudeChange =
            result & 1
                ? ~(result >> 1)
                : result >> 1;

        longitude += longitudeChange;

        coordinates.push([
            latitude / factor,
            longitude / factor
        ]);

    }

    return coordinates;

}


// ============================================================
// 29. ROUTE FORMATTING
// ============================================================

function formatDistance(kilometers) {

    if (kilometers < 1) {
        return Math.round(kilometers * 1000) + " m";
    }

    return kilometers.toFixed(2) + " km";

}

function formatWalkingTime(seconds) {

    const minutes = Math.round(seconds / 60);

    if (minutes < 1) {
        return "Less than 1 min";
    }

    if (minutes < 60) {
        return minutes + " min";
    }

    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;

    return hours + " hr " + remaining + " min";

}


// ============================================================
// 30. DISPLAY TURN-BY-TURN INSTRUCTIONS
// ============================================================

function displayRouteInstructions(maneuvers) {

    if (!routeInstruction) return;

    routeInstruction.innerHTML = "";

    if (!maneuvers || maneuvers.length === 0) {

        routeInstruction.textContent =
            "No turn-by-turn instructions available.";

        return;

    }

    const list = document.createElement("ol");

    list.className = "route-instruction-list";

    maneuvers.forEach(function(maneuver) {

        const item = document.createElement("li");

        item.textContent =
            maneuver.instruction || "Continue along the route.";

        list.appendChild(item);

    });

    routeInstruction.appendChild(list);

}


// ============================================================
// 31. REQUEST WALKING ROUTE
// ============================================================

async function requestWalkingRoute(force = false) {

    if (!navigationActive || !selectedDestination || !currentPosition) {
        return;
    }

    if (routeRequestInProgress) {
        return;
    }

    const now = Date.now();

    if (!force && now - lastRouteAttemptTime < 3000) {
        return;
    }

    const origin = {
        lat: currentPosition.lat,
        lng: currentPosition.lng
    };

    if (lastRouteOrigin && !force) {

        const movement = calculateDistance(
            lastRouteOrigin,
            origin
        );

        if (movement < 25) {
            return;
        }

    }

    const destination = selectedDestination.building;

    const requestId = ++routeRequestNumber;

    routeRequestInProgress = true;
    lastRouteAttemptTime = now;
    lastRouteOrigin = origin;

    updateRouteStatus("Calculating walking route...");

    routeRequestController = new AbortController();

    try {

        const response = await fetch(ROUTING_API, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },

            signal: routeRequestController.signal,

            body: JSON.stringify({

                locations: [
                    {
                        lat: origin.lat,
                        lon: origin.lng
                    },
                    {
                        lat: destination.lat,
                        lon: destination.lng
                    }
                ],

                costing: "pedestrian",
                units: "kilometers",
                shape_format: "polyline6",
                directions_type: "instructions"

            })

        });

        if (!response.ok) {

            throw new Error(
                "Routing service error: HTTP " + response.status
            );

        }

        const data = await response.json();

        if (requestId !== routeRequestNumber || !navigationActive) {
            return;
        }

        if (!data.trip || !data.trip.legs || !data.trip.legs.length) {

            throw new Error(
                data.error || "No walking route was found."
            );

        }

        const leg = data.trip.legs[0];
        const summary = leg.summary || data.trip.summary;

        if (!leg.shape || !summary) {
            throw new Error("The routing service returned incomplete data.");
        }

        const coordinates = decodePolyline(leg.shape, 6);

        if (coordinates.length < 2) {
            throw new Error("The walking route geometry is invalid.");
        }

        // Draw the new route.

        if (routeLayer) {
            map.removeLayer(routeLayer);
        }

        routeLayer = L.polyline(coordinates, {

            color: "#1688F8",
            weight: 7,
            opacity: 0.95,
            lineCap: "round",
            lineJoin: "round",
            smoothFactor: 1

        }).addTo(map);

        // Distance.

        if (routeDistance) {
            routeDistance.textContent =
                formatDistance(summary.length);
        }

        // Estimated walking time.

        if (routeDuration) {
            routeDuration.textContent =
                formatWalkingTime(summary.time);
        }

        // Directions.

        displayRouteInstructions(leg.maneuvers || []);

        // Fit map around the route the first time.

        if (!firstRouteLoaded) {

            const bounds = routeLayer.getBounds();

            if (userMarker) {
                bounds.extend(userMarker.getLatLng());
            }

            map.fitBounds(bounds, {
                padding: [60, 60],
                maxZoom: 19
            });

            firstRouteLoaded = true;

        }

        if (routeInformation) {
            routeInformation.style.display = "block";
        }

        updateRouteStatus("Walking route ready.");

        console.log("Walking route successfully loaded.");

    } catch (error) {

        if (error.name === "AbortError") {
            return;
        }

        console.error("Walking route error:", error);

        updateRouteStatus(
            error.message || "Unable to calculate walking route."
        );

        lastRouteOrigin = null;

    } finally {

        if (requestId === routeRequestNumber) {

            routeRequestInProgress = false;
            routeRequestController = null;

        }

    }

}


// ============================================================
// 32. ARRIVAL DETECTION
// ============================================================

function checkArrival() {

    if (!navigationActive || !selectedDestination || !currentPosition) {
        return;
    }

    const distance = calculateDistance(
        currentPosition,
        selectedDestination.building
    );

    const arrivalThreshold = Math.max(
        20,
        Math.min(currentPosition.accuracy || 20, 40)
    );

    if (distance <= arrivalThreshold) {

        updateRouteStatus("You have arrived at your destination.");

    }

}


// ============================================================
// 33. FULLSCREEN NAVIGATION
// ============================================================

const mapContainer = document.querySelector(".map-container");

let exitNavigationMapButton =
    document.getElementById("exitNavigationMap");


function createExitButton() {

    if (!mapContainer || exitNavigationMapButton) return;

    exitNavigationMapButton = document.createElement("button");

    exitNavigationMapButton.id = "exitNavigationMap";
    exitNavigationMapButton.type = "button";
    exitNavigationMapButton.textContent = "Exit Navigation";

    exitNavigationMapButton.style.cssText = `
        display: none;
        position: absolute;
        top: 65px;
        right: 15px;
        z-index: 1000;
        padding: 12px 18px;
        background: white;
        color: #173653;
        border: none;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    `;

    mapContainer.appendChild(exitNavigationMapButton);

    exitNavigationMapButton.addEventListener("click", function() {
        exitNavigationFullscreen();
    });

}


function enterNavigationFullscreen() {

    if (!mapContainer) return;

    createExitButton();

    mapContainer.classList.add("navigation-fullscreen");

    document.body.classList.add("navigation-active");

    if (exitNavigationMapButton) {
        exitNavigationMapButton.style.display = "block";
    }

    setTimeout(function() {
        map.invalidateSize();
    }, 300);

}


function exitNavigationFullscreen() {

    if (!mapContainer) return;

    mapContainer.classList.remove("navigation-fullscreen");

    document.body.classList.remove("navigation-active");

    if (exitNavigationMapButton) {
        exitNavigationMapButton.style.display = "none";
    }

    setTimeout(function() {
        map.invalidateSize();
    }, 300);

}

createExitButton();

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {
        exitNavigationFullscreen();
    }

});


// ============================================================
// 34. START NAVIGATION
// ============================================================

function startNavigation() {

    if (!selectedDestination) {

        updateRouteStatus(
            "Select a destination before starting navigation."
        );

        return;

    }

    if (!currentPosition) {

        updateRouteStatus(
            "Waiting for your GPS location."
        );

        startGPS();

        return;

    }

    navigationActive = true;

    firstRouteLoaded = false;
    lastRouteOrigin = null;
    lastRouteAttemptTime = 0;

    if (routeLayer) {

        map.removeLayer(routeLayer);

        routeLayer = null;

    }

    if (routeDistance) {
        routeDistance.textContent = "--";
    }

    if (routeDuration) {
        routeDuration.textContent = "--";
    }

    if (routeInstruction) {
        routeInstruction.innerHTML = "";
    }

    if (routeInformation) {
        routeInformation.style.display = "block";
    }

    enterNavigationFullscreen();

    updateRouteStatus("Starting walking navigation...");

    requestWalkingRoute(true);

}


if (startNavigationButton) {

    startNavigationButton.addEventListener("click", function(event) {

        event.preventDefault();

        startNavigation();

    });

} else {

    console.error("Start Navigation button was not found.");

}


// ============================================================
// 35. STOP NAVIGATION
// ============================================================

function stopNavigation() {

    navigationActive = false;
    firstRouteLoaded = false;
    lastRouteOrigin = null;

    routeRequestNumber++;

    if (routeRequestController) {

        routeRequestController.abort();

        routeRequestController = null;

    }

    routeRequestInProgress = false;

    if (routeLayer) {

        map.removeLayer(routeLayer);

        routeLayer = null;

    }

    exitNavigationFullscreen();

    if (routeDistance) {
        routeDistance.textContent = "--";
    }

    if (routeDuration) {
        routeDuration.textContent = "--";
    }

    if (routeInstruction) {
        routeInstruction.innerHTML = "";
    }

    updateRouteStatus("Navigation stopped.");

    if (routeInformation) {
        routeInformation.style.display = "none";
    }

    // GPS deliberately stays on so the location marker continues working.

}


if (stopNavigationButton) {

    stopNavigationButton.addEventListener("click", function(event) {

        event.preventDefault();

        stopNavigation();

    });

}


// ============================================================
// 36. INITIAL DISPLAY AND MAP SETUP
// ============================================================

displayBuildings(buildings);

updateNavigationButton();

setTimeout(function() {

    map.invalidateSize();

    showEntireCampus();

}, 500);


// ============================================================
// 37. FINAL INITIALIZATION
// ============================================================

console.log("--------------------------------");
console.log("FreshGuide initialized.");
console.log("Campus locations:", buildings.length);
console.log("Satellite imagery: Enabled");
console.log("Building markers: Enabled");
console.log("Building search: Enabled");
console.log("Category filters: Enabled");
console.log("GPS tracking: Ready");
console.log("Navigation button state: Ready");
console.log("Walking route service: Ready");
console.log("Fullscreen navigation: Ready");
console.log("--------------------------------");
