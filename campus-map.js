console.log("Campus map script loaded.");


let universityname = "jimma institute of technology";
let projectname = "FreshGuide";






// Campus building information

const buildings = [
    {
        name: "Main Library",
        category: "Academic",
        description: "Academic resources, study facilities and an internet corner.",
        verified: false,
        coordinates: {
            latitude:7.689021994444149, 
            longitude: 36.81985519893943 
        }
    },

    {
        name: "Administration",
        category: "Administrative",
        description: "Administrative and institutional services.",
        verified: false,
        coordinates: {
            latitude:7.687963137481732,  
            longitude: 36.82039099400505 
        }

    },

    {
        name: "Student Cafeteria",
        category: "Student Services",
        description: "Dining facilities for university students.",
        verified: false,
        coordinates: {
            latitude:7.696534806662737, 
            longitude: 36.8149593235484 
        }

    },

    {
        name: "Varneron Hall",
        category: "Student Services",
        description: "Learning classes",
        verified: false,
        coordinates: {
            latitude:7.69161176953985,  
            longitude: 36.81779754987423
        }

    },

    {
        name: "JIT Stadium",
        category: "Sports",
        description: "Sports and recreational facilities.",
        verified: false,
        coordinates: {
            latitude:7.68801300537483, 
            longitude: 36.814995034365424
        }

    },
    {
        name: "Clinic",
        category: "Student Services",
        description: "Students health Center",
        verified: false,
        coordinates: {
            latitude:7.694946304431964, 
            longitude: 36.815848517752954 
        }

    }
];
 





const buildingList = document.getElementById("buildingList");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");

// Currently selected category
let selectedCategory = "All";






// Display buildings
function displayBuildings(buildingsToDisplay) {
    buildingList.innerHTML = "";

    buildingsToDisplay.forEach(function(building) {
        buildingList.innerHTML += `
            <div class="facility-card" data-building="${building.name}">
                <h3>${building.name}</h3>
                <p>${building.description}</p>
                <small>Category: ${building.category}</small>
                <p>Status: ${building.verified ? "Verified" : "Not yet Verified"}</p>
            </div>
        `;
    });
}


//detect which building card was clicked
buildingList.addEventListener("click", function(event) {

    const card = event.target.closest(".facility-card");

    if(card){
        card.classList.add("selected");
        const buildingName=card.dataset.building;
        const marker = markers[buildingName];
       
       map.flyTo(marker.getLatLng(), 18); // Zoom in to the building location leaflet
    marker.openPopup();
    }
});




// Search and category filtering together
function filterAndDisplayBuildings() {

    const searchText = searchInput.value.toLowerCase();

    const filteredBuildings = buildings.filter(function(building) {

        const matchesSearch =
            building.name.toLowerCase().includes(searchText) ||
            building.category.toLowerCase().includes(searchText) ||
            building.description.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            building.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayBuildings(filteredBuildings);
}




// Display all buildings initially
filterAndDisplayBuildings();




// Search listener
searchInput.addEventListener("input", filterAndDisplayBuildings);




// Category filter buttons
filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        selectedCategory = button.dataset.category;

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        filterAndDisplayBuildings();
    });

});


//map lock and unlock section
const map = L.map("campusMap", {
    scrollWheelZoom: false
});

// Set the initial map location and zoom level
//map.setView([7.6820, 36.8560], 16);

// Load map tiles from OpenStreetMap
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// Add distance scale to the map
L.control.scale({
    position: "bottomleft",
    metric: true,
    imperial: false
}).addTo(map);

const mapZoomToggle = document.getElementById("mapZoomToggle");
const mapToggleText = document.querySelector(".map-toggle-text");

mapZoomToggle.classList.add("locked");

mapZoomToggle.addEventListener("click", function() {

    if (map.scrollWheelZoom.enabled()) {

        map.scrollWheelZoom.disable();

        mapZoomToggle.classList.remove("unlocked");
        mapZoomToggle.classList.add("locked");

        mapToggleText.textContent = "Map locked";

    } else {

        map.scrollWheelZoom.enable();

        mapZoomToggle.classList.remove("locked");
        mapZoomToggle.classList.add("unlocked");

        mapToggleText.textContent = "Map unlocked";

    }

});




// Store all building markers
const markers = {};
const allMarkers = L.featureGroup();


// Create markers for all buildings
buildings.forEach(function(building) {

    if (building.coordinates !== null) {

        const marker = L.marker([
            building.coordinates.latitude,
            building.coordinates.longitude
        ]).addTo(allMarkers);

        markers[building.name] = marker;

        // Attach popup information to the marker
        marker.bindPopup(`
            <h3>${building.name}</h3>
            <p>${building.description}</p>
        `);

        // Close popup automatically with a fade effect
        marker.on("popupopen", function() {

            const popupElement = marker.getPopup().getElement();

            popupElement.classList.remove("fade-out");

            setTimeout(function() {

                if (marker.isPopupOpen()) {

                    popupElement.classList.add("fade-out");

                    setTimeout(function() {
                        marker.closePopup();
                    }, 1000);

                }

            }, 3000);

        });

    }

});

// Add all markers to the map
allMarkers.addTo(map);
const resetMapButton = document.getElementById("resetMap");

resetMapButton.addEventListener("click", function() {
    map.fitBounds(allMarkers.getBounds());
});

// Automatically adjust map to show all markers
map.fitBounds(allMarkers.getBounds());
