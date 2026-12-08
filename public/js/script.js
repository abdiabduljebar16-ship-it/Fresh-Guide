
// Get the search input
const searchInput = document.getElementById("searchInput");

// Get all feature cards
const cards = document.querySelectorAll(".card");

// Listen for typing in the search box
searchInput.addEventListener("input", function () {

    // Get the user's search text
    const searchText = searchInput.value.toLowerCase();

    // Check every card
    cards.forEach(function (card) {

        // Get the card's text
        const cardText = card.textContent.toLowerCase();

        // Check whether it matches the search
        if (cardText.includes(searchText)) {
            card.style.display = "block";
        } else {
            card.style.display = "none";
        }

    });

});
