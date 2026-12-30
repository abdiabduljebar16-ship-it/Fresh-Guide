/* =========================
   MOBILE NAVIGATION
========================= */

const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");

function setMenu(open) {
    navMenu.classList.toggle("active", open);
    menuToggle.classList.toggle("active", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
        "aria-label",
        open ? "Close navigation menu" : "Open navigation menu"
    );
}

if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", function () {
        setMenu(!navMenu.classList.contains("active"));
    });

    // Close menu after clicking a navigation link
    navMenu.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            setMenu(false);
        });
    });
}

/* =========================
   ACTIVE NAVIGATION (home page only)
========================= */

const pageSections = document.querySelectorAll("main section[id]");
const navigationLinks = document.querySelectorAll(".nav-links a");

function updateActiveNavigation() {
    let currentSection = "home";

    pageSections.forEach(function (section) {
        const top = section.offsetTop;
        const height = section.offsetHeight;

        if (
            window.scrollY >= top - 150 &&
            window.scrollY < top + height - 150
        ) {
            currentSection = section.id;
        }
    });

    navigationLinks.forEach(function (link) {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + currentSection
        );
    });
}

// Only run on pages that have the home sections (not login/register)
if (document.getElementById("home")) {
    window.addEventListener("scroll", updateActiveNavigation);
    window.addEventListener("load", updateActiveNavigation);
}

/* =========================
   FRESHGUIDE SEARCH
========================= */

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");

const searchSections = [
    { id: "home", keywords: ["home", "welcome", "freshguide"] },
    {
        id: "academics",
        keywords: [
            "academic", "academics", "department", "departments",
            "gpa", "placement", "resources", "registration"
        ]
    },
    {
        id: "courses",
        keywords: ["course", "courses", "semester", "credit", "curriculum"]
    },
    {
        id: "campus",
        keywords: [
            "campus", "building", "buildings", "map",
            "facility", "facilities", "services", "library"
        ]
    },
    {
        id: "community",
        keywords: [
            "community", "question", "questions", "discussion",
            "discussions", "students", "knowledge"
        ]
    }
];

if (searchForm && searchInput) {
    // Visible message instead of alert()
    const searchMessage = document.createElement("p");
    searchMessage.className = "search-message";
    searchMessage.setAttribute("role", "status");
    searchMessage.setAttribute("aria-live", "polite");
    searchForm.insertAdjacentElement("afterend", searchMessage);

    searchInput.addEventListener("input", function () {
        searchMessage.textContent = "";
    });

    searchForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const value = searchInput.value.trim().toLowerCase();

        if (!value) {
            searchMessage.textContent = "Type a keyword such as “courses” or “campus map”.";
            searchInput.focus();
            return;
        }

        const match = searchSections.find(function (section) {
            return section.keywords.some(function (keyword) {
                return keyword.includes(value) || value.includes(keyword);
            });
        });

        if (match) {
            searchMessage.textContent = "";
            document.getElementById(match.id).scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        } else {
            searchMessage.textContent =
                "No match for “" + searchInput.value.trim() +
                "”. Try academics, courses, campus or community.";
        }
    });
}

