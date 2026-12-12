// ======================================
// FRESHGUIDE COMMUNITY
// ======================================

const API_URL = "/api";

const questionsList = document.getElementById("questionsList");
const questionForm = document.getElementById("questionForm");

const searchInput = document.getElementById("searchQuestions");
const categoryFilter = document.getElementById("filterCategory");
const sortSelect = document.getElementById("sortQuestions");

const prevPageBtn = document.getElementById("prevPage");
const nextPageBtn = document.getElementById("nextPage");
const pageInfo = document.getElementById("pageInfo");

const QUESTIONS_PER_PAGE = 5;

let currentPage = 1;
let allQuestions = [];

// ======================================
// AUTHENTICATION HELPERS
// ======================================

function getToken() {
    return sessionStorage.getItem("freshguideToken");
}

function getUser() {
    try {
        return JSON.parse(sessionStorage.getItem("freshguideUser"));
    } catch {
        return null;
    }
}

function getUserRole() {
    const user = getUser();

    if (user?.role) return user.role;
    if (user?.user?.role) return user.user.role;

    const token = getToken();

    if (token) {
        try {
            const payload = JSON.parse(
                atob(
                    token.split(".")[1]
                        .replace(/-/g, "+")
                        .replace(/_/g, "/")
                )
            );

            return payload.role || null;
        } catch {
            return null;
        }
    }

    return null;
}

function isModerator() {
    return ["moderator", "admin"].includes(getUserRole());
}

// ======================================
// CREATE HTML ELEMENT
// ======================================

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined && text !== null) {
        element.textContent = text;
    }

    return element;
}

// ======================================
// API HELPER
// ======================================

async function getData(url) {
    const token = getToken();
    const headers = {};

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        method: "GET",
        headers
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
}

// ======================================
// MODERATION ACTION
// ======================================

async function moderationAction(endpoint, successMessage) {
    const token = getToken();

    if (!token) {
        alert("Please log in first.");
        return false;
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Moderation action failed."
            );
        }

        alert(successMessage);
        return true;

    } catch (error) {
        alert(error.message);
        console.error("Moderation error:", error);
        return false;
    }
}

// ======================================
// CREATE MODERATION BUTTON
// ======================================

function createModerationButton(text, endpoint, message) {
    const button = createElement(
        "button",
        "moderation-button",
        text
    );

    button.type = "button";

    button.addEventListener("click", async () => {
        const success = await moderationAction(endpoint, message);

        if (success) {
            await loadQuestions();
        }
    });

    return button;
}

// ======================================
// REPORT CONTENT
// ======================================

function createReportControl(parent, targetType, targetId) {
    const reportContainer = createElement(
        "div",
        "report-container"
    );

    const reportButton = createElement(
        "button",
        "report-button",
        "Report"
    );

    reportButton.type = "button";

    reportButton.addEventListener("click", () => {
        if (!getToken()) {
            alert("Please log in before reporting content.");
            return;
        }

        if (reportContainer.querySelector("form")) {
            return;
        }

        reportButton.disabled = true;

        const reportForm = createElement(
            "form",
            "report-form"
        );

        const reasonLabel = createElement(
            "label",
            "",
            "Reason for reporting:"
        );

        const reasonSelect = createElement("select");

        reasonSelect.required = true;

        const defaultOption = createElement(
            "option",
            "",
            "Choose a reason"
        );

        defaultOption.value = "";
        defaultOption.disabled = true;
        defaultOption.selected = true;

        reasonSelect.appendChild(defaultOption);

        const reasons = [
            "Spam",
            "Harassment",
            "False Information",
            "Inappropriate Content",
            "Other"
        ];

        reasons.forEach(reason => {
            const option = createElement(
                "option",
                "",
                reason
            );

            option.value = reason;
            reasonSelect.appendChild(option);
        });

        const detailsLabel = createElement(
            "label",
            "",
            "Additional details (optional):"
        );

        const detailsInput = createElement("textarea");

        detailsInput.placeholder =
            "Explain why you are reporting this content...";

        detailsInput.maxLength = 1000;

        const message = createElement(
            "p",
            "report-message"
        );

        const submitButton = createElement(
            "button",
            "",
            "Submit Report"
        );

        submitButton.type = "submit";

        const cancelButton = createElement(
            "button",
            "",
            "Cancel"
        );

        cancelButton.type = "button";

        cancelButton.addEventListener("click", () => {
            reportForm.remove();
            reportButton.disabled = false;
        });

        reportForm.append(
            reasonLabel,
            reasonSelect,
            detailsLabel,
            detailsInput,
            submitButton,
            cancelButton,
            message
        );

        reportContainer.appendChild(reportForm);

        reportForm.addEventListener("submit", async event => {
            event.preventDefault();

            const token = getToken();

            if (!token) {
                message.textContent =
                    "Please log in before reporting content.";

                return;
            }

            const reason = reasonSelect.value;
            const details = detailsInput.value.trim();

            if (!reason) {
                message.textContent =
                    "Please choose a report reason.";

                return;
            }

            submitButton.disabled = true;
            message.textContent = "Submitting report...";

            try {
                const response = await fetch(
                    `${API_URL}/reports`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            targetType,
                            targetId,
                            reason,
                            details
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to submit report."
                    );
                }

                reportForm.innerHTML = "";

                const successMessage = createElement(
                    "p",
                    "report-success",
                    "Report submitted successfully. Thank you."
                );

                reportForm.appendChild(successMessage);

            } catch (error) {
                message.textContent = error.message;
                submitButton.disabled = false;

                console.error("Report submission error:", error);
            }
        });
    });

    reportContainer.appendChild(reportButton);
    parent.appendChild(reportContainer);
}

// ======================================
// QUESTION DATE
// ======================================

function getQuestionDate(question) {
    const dateValue =
        question.createdAt ||
        question.created_at ||
        question.date ||
        question.updatedAt;

    const timestamp = dateValue
        ? new Date(dateValue).getTime()
        : 0;

    return Number.isNaN(timestamp) ? 0 : timestamp;
}

// ======================================
// LOAD QUESTIONS
// ======================================

async function loadQuestions() {
    if (!questionsList) return;

    questionsList.textContent = "Loading questions...";

    try {
        const data = await getData(`${API_URL}/questions`);

        allQuestions = Array.isArray(data)
            ? data
            : (data.questions || []);

        displayQuestions();

    } catch (error) {
        questionsList.textContent = "Failed to load questions.";

        console.error("Question loading error:", error);
    }
}

// ======================================
// SEARCH, FILTER, SORT AND PAGINATION
// ======================================

function displayQuestions() {
    if (!questionsList) return;

    questionsList.innerHTML = "";

    const searchText = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const selectedCategory = categoryFilter
        ? categoryFilter.value
        : "All";

    const selectedSort = sortSelect
        ? sortSelect.value
        : "latest";

    const filteredQuestions = allQuestions.filter(question => {
        const title = (question.title || "").toLowerCase();

        const description =
            (question.description || "").toLowerCase();

        const matchesSearch =
            title.includes(searchText) ||
            description.includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            question.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    filteredQuestions.sort((a, b) => {
        const dateA = getQuestionDate(a);
        const dateB = getQuestionDate(b);

        if (selectedSort === "oldest") {
            return dateA - dateB;
        }

        return dateB - dateA;
    });

    const totalPages = Math.max(
        1,
        Math.ceil(
            filteredQuestions.length / QUESTIONS_PER_PAGE
        )
    );

    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    const startIndex =
        (currentPage - 1) * QUESTIONS_PER_PAGE;

    const currentQuestions = filteredQuestions.slice(
        startIndex,
        startIndex + QUESTIONS_PER_PAGE
    );

    if (filteredQuestions.length === 0) {
        questionsList.textContent =
            "No matching questions found.";
    } else {
        currentQuestions.forEach(question => {
            renderQuestion(question);
        });
    }

    updatePagination(totalPages);
}

// ======================================
// UPDATE PAGINATION
// ======================================

function updatePagination(totalPages) {
    if (pageInfo) {
        pageInfo.textContent =
            `Page ${currentPage} of ${totalPages}`;
    }

    if (prevPageBtn) {
        prevPageBtn.disabled = currentPage === 1;
    }

    if (nextPageBtn) {
        nextPageBtn.disabled = currentPage === totalPages;
    }
}

// ======================================
// PREVIOUS PAGE
// ======================================

if (prevPageBtn) {
    prevPageBtn.addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;

            displayQuestions();

            window.scrollTo({
                top: questionsList.offsetTop - 100,
                behavior: "smooth"
            });
        }
    });
}

// ======================================
// NEXT PAGE
// ======================================

if (nextPageBtn) {
    nextPageBtn.addEventListener("click", () => {
        currentPage++;

        displayQuestions();

        window.scrollTo({
            top: questionsList.offsetTop - 100,
            behavior: "smooth"
        });
    });
}

// ======================================
// RENDER QUESTION
// ======================================

function renderQuestion(question) {
    const card = createElement("div", "question-card");

    const title = createElement(
        "h3",
        "",
        question.title || "Untitled question"
    );

    const description = createElement(
        "p",
        "",
        question.description || ""
    );

    const category = createElement(
        "p",
        "question-category",
        "Category: " + (question.category || "General")
    );

    const author = createElement(
        "small",
        "",
        "Posted by: " +
        (question.author?.fullName || "Student")
    );

    card.append(title, description, category, author);

    // MODERATOR QUESTION CONTROLS
    if (isModerator()) {
        const controls = createElement(
            "div",
            "moderation-controls"
        );

        if (question.status === "hidden") {
            controls.appendChild(
                createModerationButton(
                    "Restore Question",
                    `/questions/${question._id}/restore`,
                    "Question restored successfully."
                )
            );
        } else {
            controls.appendChild(
                createModerationButton(
                    "Hide Question",
                    `/questions/${question._id}/hide`,
                    "Question hidden successfully."
                )
            );
        }

        card.appendChild(controls);
    }

    // REPORT QUESTION
    createReportControl(
        card,
        "Question",
        question._id
    );

    questionsList.appendChild(card);

    loadAnswers(question._id, card);
    loadComments(question._id, card);
}

// ======================================
// SEARCH EVENT
// ======================================

if (searchInput) {
    searchInput.addEventListener("input", () => {
        currentPage = 1;
        displayQuestions();
    });
}

// ======================================
// CATEGORY FILTER EVENT
// ======================================

if (categoryFilter) {
    categoryFilter.addEventListener("change", () => {
        currentPage = 1;
        displayQuestions();
    });
}

// ======================================
// SORT EVENT
// ======================================

if (sortSelect) {
    sortSelect.addEventListener("change", () => {
        currentPage = 1;
        displayQuestions();
    });
}

// ======================================
// POST A NEW QUESTION
// ======================================

if (questionForm) {
    questionForm.addEventListener("submit", async event => {
        event.preventDefault();

        const message =
            document.getElementById("questionMessage");

        const token = getToken();

        if (!token) {
            if (message) {
                message.textContent =
                    "Please log in before posting a question.";
            }

            return;
        }

        const title = document
            .getElementById("questionTitle")
            .value.trim();

        const description = document
            .getElementById("questionDescription")
            .value.trim();

        const category = document
            .getElementById("questionCategory").value;

        try {
            const response = await fetch(
                `${API_URL}/questions`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        title,
                        description,
                        category
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                if (message) {
                    message.textContent =
                        data.message || "Failed to post question.";
                }

                return;
            }

            if (message) {
                message.textContent =
                    "Question posted successfully!";
            }

            questionForm.reset();
            currentPage = 1;

            await loadQuestions();

        } catch (error) {
            if (message) {
                message.textContent =
                    "Cannot connect to the server.";
            }

            console.error("Question posting error:", error);
        }
    });
}

// ======================================
// LOAD ANSWERS
// ======================================

async function loadAnswers(questionId, card) {
    const section = createElement(
        "div",
        "answers-section"
    );

    const heading = createElement(
        "h4",
        "",
        "Answers"
    );

    const list = createElement(
        "div",
        "answers-list"
    );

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
            for (const answer of answers) {
                const answerBox = createElement(
                    "div",
                    "answer-card"
                );

                const content = createElement(
                    "p",
                    "",
                    answer.content || ""
                );

                const answerAuthor = createElement(
                    "small",
                    "",
                    "Answered by: " +
                    (answer.author?.fullName || "Student")
                );

                answerBox.append(content, answerAuthor);

                // MODERATOR ANSWER CONTROLS
                if (isModerator()) {
                    const controls = createElement(
                        "div",
                        "moderation-controls"
                    );

                    if (answer.status === "hidden") {
                        controls.appendChild(
                            createModerationButton(
                                "Restore Answer",
                                `/answers/${answer._id}/restore`,
                                "Answer restored successfully."
                            )
                        );
                    } else {
                        controls.appendChild(
                            createModerationButton(
                                "Hide Answer",
                                `/answers/${answer._id}/hide`,
                                "Answer hidden successfully."
                            )
                        );
                    }

                    answerBox.appendChild(controls);
                }

                // REPORT ANSWER
                createReportControl(
                    answerBox,
                    "Answer",
                    answer._id
                );

                await loadAnswerComments(
                    answer._id,
                    answerBox
                );

                list.appendChild(answerBox);
            }
        }

    } catch (error) {
        list.textContent = "Could not load answers.";

        console.error("Answer loading error:", error);
    }

    const answerForm = createElement(
        "form",
        "answer-form"
    );

    const answerInput = createElement("textarea");

    answerInput.placeholder = "Write your answer...";
    answerInput.required = true;

    const answerButton = createElement(
        "button",
        "",
        "Post Answer"
    );

    answerButton.type = "submit";

    const answerMessage = createElement(
        "p",
        "answer-message"
    );

    answerForm.append(
        answerInput,
        answerButton,
        answerMessage
    );

    answerForm.addEventListener("submit", async event => {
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
                        Authorization: `Bearer ${token}`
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
            answerMessage.textContent =
                "Cannot connect to the server.";

            console.error("Answer posting error:", error);
        }
    });

    section.appendChild(answerForm);
    card.appendChild(section);
}

// ======================================
// LOAD COMMENTS ON ANSWERS
// ======================================

async function loadAnswerComments(answerId, answerBox) {
    const section = createElement(
        "div",
        "answer-comments-section"
    );

    const heading = createElement(
        "h5",
        "",
        "Comments on this answer"
    );

    const list = createElement(
        "div",
        "answer-comments-list"
    );

    section.append(heading, list);

    try {
        const data = await getData(
            `${API_URL}/comments/answer/${answerId}`
        );

        const comments = Array.isArray(data)
            ? data
            : (data.comments || []);

        if (comments.length === 0) {
            list.textContent =
                "No comments on this answer yet.";
        } else {
            comments.forEach(comment => {
                const commentBox = createElement(
                    "div",
                    "answer-comment-card"
                );

                const content = createElement(
                    "p",
                    "",
                    comment.content || ""
                );

                const author = createElement(
                    "small",
                    "",
                    "Comment by: " +
                    (comment.author?.fullName || "Student")
                );

                commentBox.append(content, author);

                // MODERATOR COMMENT CONTROLS
                if (isModerator()) {
                    const controls = createElement(
                        "div",
                        "moderation-controls"
                    );

                    if (comment.status === "hidden") {
                        controls.appendChild(
                            createModerationButton(
                                "Restore Comment",
                                `/comments/${comment._id}/restore`,
                                "Comment restored successfully."
                            )
                        );
                    } else {
                        controls.appendChild(
                            createModerationButton(
                                "Hide Comment",
                                `/comments/${comment._id}/hide`,
                                "Comment hidden successfully."
                            )
                        );
                    }

                    commentBox.appendChild(controls);
                }

                // REPORT ANSWER COMMENT
                createReportControl(
                    commentBox,
                    "Comment",
                    comment._id
                );

                list.appendChild(commentBox);
            });
        }

    } catch (error) {
        list.textContent =
            "Could not load answer comments.";

        console.error(
            "Answer comments loading error:",
            error
        );
    }

    const commentForm = createElement(
        "form",
        "answer-comment-form"
    );

    const commentInput = createElement("textarea");

    commentInput.placeholder =
        "Write a comment on this answer...";

    commentInput.required = true;

    const commentButton = createElement(
        "button",
        "",
        "Post Comment"
    );

    commentButton.type = "submit";

    const commentMessage = createElement(
        "p",
        "answer-comment-message"
    );

    commentForm.append(
        commentInput,
        commentButton,
        commentMessage
    );

    commentForm.addEventListener("submit", async event => {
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
            const response = await fetch(
                `${API_URL}/comments`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        answer: answerId,
                        content
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                commentMessage.textContent =
                    data.message ||
                    "Failed to post answer comment.";

                return;
            }

            await loadQuestions();

        } catch (error) {
            commentMessage.textContent =
                "Cannot connect to the server.";

            console.error(
                "Answer comment posting error:",
                error
            );
        }
    });

    section.appendChild(commentForm);
    answerBox.appendChild(section);
}

// ======================================
// LOAD COMMENTS ON QUESTIONS
// ======================================

async function loadComments(questionId, card) {
    const section = createElement(
        "div",
        "comments-section"
    );

    const heading = createElement(
        "h4",
        "",
        "Comments"
    );

    const list = createElement(
        "div",
        "comments-list"
    );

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
                    comment.content || ""
                );

                const commentAuthor = createElement(
                    "small",
                    "",
                    "Comment by: " +
                    (comment.author?.fullName || "Student")
                );

                commentBox.append(
                    content,
                    commentAuthor
                );

                // MODERATOR COMMENT CONTROLS
                if (isModerator()) {
                    const controls = createElement(
                        "div",
                        "moderation-controls"
                    );

                    if (comment.status === "hidden") {
                        controls.appendChild(
                            createModerationButton(
                                "Restore Comment",
                                `/comments/${comment._id}/restore`,
                                "Comment restored successfully."
                            )
                        );
                    } else {
                        controls.appendChild(
                            createModerationButton(
                                "Hide Comment",
                                `/comments/${comment._id}/hide`,
                                "Comment hidden successfully."
                            )
                        );
                    }

                    commentBox.appendChild(controls);
                }

                // REPORT QUESTION COMMENT
                createReportControl(
                    commentBox,
                    "Comment",
                    comment._id
                );

                list.appendChild(commentBox);
            });
        }

    } catch (error) {
        list.textContent = "Could not load comments.";

        console.error("Comment loading error:", error);
    }

    const commentForm = createElement(
        "form",
        "comment-form"
    );

    const commentInput = createElement("textarea");

    commentInput.placeholder = "Write a comment...";
    commentInput.required = true;

    const commentButton = createElement(
        "button",
        "",
        "Post Comment"
    );

    commentButton.type = "submit";

    const commentMessage = createElement(
        "p",
        "comment-message"
    );

    commentForm.append(
        commentInput,
        commentButton,
        commentMessage
    );

    commentForm.addEventListener("submit", async event => {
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
            const response = await fetch(
                `${API_URL}/comments`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        question: questionId,
                        content
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                commentMessage.textContent =
                    data.message || "Failed to post comment.";

                return;
            }

            await loadQuestions();

        } catch (error) {
            commentMessage.textContent =
                "Cannot connect to the server.";

            console.error(
                "Question comment posting error:",
                error
            );
        }
    });

    section.appendChild(commentForm);
    card.appendChild(section);
}

// ======================================
// START COMMUNITY
// ======================================

loadQuestions();