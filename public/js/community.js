// ======================================
// FRESHGUIDE COMMUNITY
// ======================================

const API_URL = "/api";

const questionsList = document.getElementById("questionsList");
const questionForm = document.getElementById("questionForm");


// ======================================
// GET LOGIN TOKEN
// ======================================

function getToken() {
    return sessionStorage.getItem("freshguideToken");
}


// ======================================
// HELPER: CREATE ELEMENT
// ======================================

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}


// ======================================
// HELPER: GET API DATA
// ======================================

async function getData(url) {
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
}


// ======================================
// DISPLAY COMMUNITY QUESTIONS
// ======================================

async function loadQuestions() {

    questionsList.textContent = "Loading questions...";

    try {

        const data = await getData(`${API_URL}/questions`);

        const questions = Array.isArray(data)
            ? data
            : (data.questions || []);

        questionsList.innerHTML = "";

        if (questions.length === 0) {
            questionsList.textContent =
                "No questions have been posted yet.";
            return;
        }

        for (const question of questions) {

            const card = createElement("div", "question-card");

            const title = createElement("h3", "", question.title);

            const description = createElement(
                "p",
                "",
                question.description
            );

            const category = createElement(
                "p",
                "question-category",
                "Category: " + question.category
            );

            const author = createElement(
                "small",
                "",
                "Posted by: " +
                (question.author?.fullName || "Student")
            );

            card.append(title, description, category, author);

            // Load answers and comments
            await loadAnswers(question._id, card);
            await loadComments(question._id, card);

            questionsList.appendChild(card);
        }

    } catch (error) {

        questionsList.textContent = "Failed to load questions.";

        console.error("Question loading error:", error);

    }
}


// ======================================
// POST A NEW QUESTION
// ======================================

if (questionForm) {

    questionForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const message = document.getElementById("questionMessage");

        const token = getToken();

        if (!token) {
            message.textContent =
                "Please log in before posting a question.";
            return;
        }

        const title = document.getElementById("questionTitle").value.trim();

        const description = document
            .getElementById("questionDescription")
            .value.trim();

        const category = document.getElementById("questionCategory").value;

        try {

            const response = await fetch(`${API_URL}/questions`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    title,
                    description,
                    category
                })

            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent =
                    data.message || "Failed to post question.";
                return;
            }

            message.textContent = "Question posted successfully!";

            questionForm.reset();

            await loadQuestions();

        } catch (error) {

            message.textContent = "Cannot connect to the server.";

            console.error("Question posting error:", error);

        }

    });

}


// ======================================
// DISPLAY ANSWERS
// ======================================

async function loadAnswers(questionId, card) {

    const section = createElement("div", "answers-section");

    const heading = createElement("h4", "", "Answers");

    const list = createElement("div", "answers-list");

    section.append(heading, list);

    try {

        const data = await getData(
            `${API_URL}/answers/question/${questionId}`
        );

        const answers = Array.isArray(data)
            ? data
            : (data.answers || []);

        if (answers.length === 0) {

            list.textContent = "No answers yet.";

        } else {

            answers.forEach(answer => {

                const answerBox = createElement("div", "answer-card");

                const content = createElement(
                    "p",
                    "",
                    answer.content
                );

                const answerAuthor = createElement(
                    "small",
                    "",
                    "Answered by: " +
                    (answer.author?.fullName || "Student")
                );

                answerBox.append(content, answerAuthor);

                list.appendChild(answerBox);

            });

        }

    } catch (error) {

        list.textContent = "Could not load answers.";

        console.error("Answer loading error:", error);

    }


    // ANSWER FORM

    const answerForm = createElement("form", "answer-form");

    const answerInput = createElement("textarea");

    answerInput.placeholder = "Write your answer...";
    answerInput.required = true;

    const answerButton = createElement("button", "", "Post Answer");
    answerButton.type = "submit";

    const answerMessage = createElement("p", "answer-message");

    answerForm.append(answerInput, answerButton, answerMessage);

    answerForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const token = getToken();

        if (!token) {
            answerMessage.textContent =
                "Please log in before posting an answer.";
            return;
        }

        const content = answerInput.value.trim();

        if (!content) return;

        try {

            const response = await fetch(
                `${API_URL}/answers/question/${questionId}`,
                {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify({ content })

                }
            );

            const data = await response.json();

            if (!response.ok) {
                answerMessage.textContent =
                    data.message || "Failed to post answer.";
                return;
            }

            answerMessage.textContent =
                "Answer posted successfully!";

            answerInput.value = "";

            await loadQuestions();

        } catch (error) {

            answerMessage.textContent = "Cannot connect to the server.";

            console.error("Answer posting error:", error);

        }

    });

    section.appendChild(answerForm);

    card.appendChild(section);

}


// ======================================
// DISPLAY COMMENTS
// ======================================

async function loadComments(questionId, card) {

    const section = createElement("div", "comments-section");

    const heading = createElement("h4", "", "Comments");

    const list = createElement("div", "comments-list");

    section.append(heading, list);

    try {

        const data = await getData(
            `${API_URL}/comments/question/${questionId}`
        );

        const comments = Array.isArray(data)
            ? data
            : (data.comments || []);

        if (comments.length === 0) {

            list.textContent = "No comments yet.";

        } else {

            comments.forEach(comment => {

                const commentBox = createElement(
                    "div",
                    "comment-card"
                );

                const content = createElement(
                    "p",
                    "",
                    comment.content
                );

                const commentAuthor = createElement(
                    "small",
                    "",
                    "Comment by: " +
                    (comment.author?.fullName || "Student")
                );

                commentBox.append(content, commentAuthor);

                list.appendChild(commentBox);

            });

        }

    } catch (error) {

        list.textContent = "Could not load comments.";

        console.error("Comment loading error:", error);

    }


    // COMMENT FORM

    const commentForm = createElement("form", "comment-form");

    const commentInput = createElement("textarea");

    commentInput.placeholder = "Write a comment...";
    commentInput.required = true;

    const commentButton = createElement("button", "", "Post Comment");
    commentButton.type = "submit";

    const commentMessage = createElement("p", "comment-message");

    commentForm.append(
        commentInput,
        commentButton,
        commentMessage
    );

    commentForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const token = getToken();

        if (!token) {
            commentMessage.textContent =
                "Please log in before commenting.";
            return;
        }

        const content = commentInput.value.trim();

        if (!content) return;

        try {

            const response = await fetch(`${API_URL}/comments`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                // IMPORTANT:
                // Backend expects "question", not "questionId".
                body: JSON.stringify({
                    question: questionId,
                    content: content
                })

            });

            const data = await response.json();

            if (!response.ok) {
                commentMessage.textContent =
                    data.message || "Failed to post comment.";
                return;
            }

            commentMessage.textContent =
                "Comment posted successfully!";

            commentInput.value = "";

            await loadQuestions();

        } catch (error) {

            commentMessage.textContent = "Cannot connect to the server.";

            console.error("Comment posting error:", error);

        }

    });

    section.appendChild(commentForm);

    card.appendChild(section);

}


// ======================================
// LOAD QUESTIONS WHEN PAGE OPENS
// ======================================

loadQuestions();