// ======================================
// FRESHGUIDE AUTHENTICATION
// ======================================

// Use the same server that serves the website
const API_URL = "/api/auth";


// ======================================
// USER REGISTRATION
// ======================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;

        const message = document.getElementById("registerMessage");

        try {

            const response = await fetch(`${API_URL}/register`, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    fullName,
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {

                message.textContent = data.message || "Registration failed.";
                return;

            }

            message.textContent =
                "Registration successful! You can now log in.";

            registerForm.reset();

        } catch (error) {

            message.textContent = "Cannot connect to the server.";

            console.error("Registration error:", error);

        }

    });

}


// ======================================
// USER LOGIN
// ======================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        const message = document.getElementById("loginMessage");

        try {

            const response = await fetch(`${API_URL}/login`, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {

                message.textContent = data.message || "Login failed.";
                return;

            }

            // Store login information
            sessionStorage.setItem("freshguideToken", data.token);

            sessionStorage.setItem(
                "freshguideUser",
                JSON.stringify(data.user)
            );

            message.textContent = "Login successful!";

            // Check where the user came from
            const params = new URLSearchParams(window.location.search);

            const nextPage = params.get("next");

            // Redirect to the requested page
            if (nextPage === "community.html") {

                window.location.href = "community.html";

            } else {

                window.location.href = "index.html";

            }

        } catch (error) {

            message.textContent = "Cannot connect to the server.";

            console.error("Login error:", error);

        }

    });

}