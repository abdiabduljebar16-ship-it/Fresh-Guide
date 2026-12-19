/* =========================
   COMMUNITY Q&A (front-end only)
   Questions are saved in this browser until a backend exists.
========================= */

const STORAGE_KEY = "freshguide-questions";

const sampleQuestions = [
    {
        title: "How is GPA calculated in the first semester?",
        category: "Academics",
        body: "Is it based on credit hours or just the average of course grades?",
        author: "Sample student"
    },
    {
        title: "Where can I find the library on campus?",
        category: "Campus",
        body: "I’m new and can’t find the main library. Can someone point me to it?",
        author: "Sample student"
    },
    {
        title: "How many credit hours should I take per semester?",
        category: "Courses",
        body: "Looking for advice from students who already finished their freshman year.",
        author: "Sample student"
    }
];

const form = document.getElementById("question-form");
const list = document.getElementById("question-list");
const filterButtons = document.querySelectorAll(".filter-btn");
const formStatus = document.getElementById("form-status");

let userQuestions = loadQuestions();
let activeCategory = "All";

function loadQuestions() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
        return [];
    }
}

function saveQuestions() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userQuestions));
    } catch (e) {
        /* storage unavailable: questions stay for this visit only */
    }
}

function renderQuestions() {
    const all = userQuestions.concat(sampleQuestions);
    const shown = all.filter(function (q) {
        return activeCategory === "All" || q.category === activeCategory;
    });

    list.textContent = "";

    if (shown.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-state";
        empty.textContent = "No questions in this category yet. Be the first to ask one.";
        list.appendChild(empty);
        return;
    }

    shown.forEach(function (q) {
        const item = document.createElement("article");
        item.className = "question";

        const title = document.createElement("h3");
        title.textContent = q.title;

        const meta = document.createElement("p");
        meta.className = "question-meta";
        meta.textContent = q.category + " | Asked by " + q.author;

        const body = document.createElement("p");
        body.textContent = q.body;

        const note = document.createElement("p");
        note.className = "answer-note";
        note.textContent =
            "Answers here are peer advice, not official information. " +
            "Check important details with your department.";

        item.append(title, meta, body, note);
        list.appendChild(item);
    });
}

filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        activeCategory = button.dataset.category;
        filterButtons.forEach(function (b) {
            b.setAttribute("aria-pressed", String(b === button));
        });
        renderQuestions();
    });
});

function setError(field, message) {
    const error = document.getElementById(field.id + "-error");
    field.setAttribute("aria-invalid", "true");
    error.textContent = message;
}

function clearError(field) {
    const error = document.getElementById(field.id + "-error");
    field.removeAttribute("aria-invalid");
    error.textContent = "";
}

form.querySelectorAll("input, textarea").forEach(function (field) {
    field.addEventListener("input", function () {
        clearError(field);
        formStatus.textContent = "";
    });
});

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = document.getElementById("q-title");
    const category = document.getElementById("q-category");
    const body = document.getElementById("q-body");

    clearError(title);
    clearError(body);

    let firstInvalid = null;

    if (title.value.trim().length < 10) {
        setError(title, "Write a question of at least 10 characters.");
        firstInvalid = title;
    }

    if (!body.value.trim()) {
        setError(body, "Add some details so others can answer.");
        firstInvalid = firstInvalid || body;
    }

    if (firstInvalid) {
        firstInvalid.focus();
        return;
    }

    userQuestions.unshift({
        title: title.value.trim(),
        category: category.value,
        body: body.value.trim(),
        author: "You"
    });
    saveQuestions();

    form.reset();
    activeCategory = "All";
    filterButtons.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.category === "All"));
    });
    renderQuestions();

    formStatus.textContent = "Question posted. It appears at the top of the list.";
});

renderQuestions();
