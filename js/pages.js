/* =========================
   INFORMATION PAGES
   Replace the sample data below with official JIT information.
========================= */

/* ---------- DATA (sample: verify before publishing) ---------- */

const departments = [
    { name: "Department 1", college: "College of Engineering", programs: "BSc program (sample)" },
    { name: "Department 2", college: "College of Engineering", programs: "BSc program (sample)" },
    { name: "Department 3", college: "College of Computing", programs: "BSc program (sample)" },
    { name: "Department 4", college: "College of Computing", programs: "BSc program (sample)" }
];

const courses = [
    { semester: "Semester 1", code: "TBD", name: "Communicative English Skills", ects: 5 },
    { semester: "Semester 1", code: "TBD", name: "Mathematics for Natural Science", ects: 5 },
    { semester: "Semester 1", code: "TBD", name: "General Physics", ects: 5 },
    { semester: "Semester 2", code: "TBD", name: "Critical Thinking", ects: 5 },
    { semester: "Semester 2", code: "TBD", name: "Emerging Technologies", ects: 5 },
    { semester: "Semester 2", code: "TBD", name: "Physical Fitness", ects: 0 }
];

const buildings = [
    { name: "Main Library", type: "Facility", note: "Study space and books (location to be confirmed)." },
    { name: "Academic Block A", type: "Academic", note: "Lecture rooms (sample)." },
    { name: "Academic Block B", type: "Academic", note: "Lecture rooms (sample)." },
    { name: "Cafeteria", type: "Facility", note: "Meals for students (sample)." }
];

/* Common 4.0 scale used by many Ethiopian universities.
   Confirm against the official JIT grading policy. */
const gradePoints = {
    "A+": 4.0, "A": 4.0, "A-": 3.75,
    "B+": 3.5, "B": 3.0, "B-": 2.75,
    "C+": 2.5, "C": 2.0, "C-": 1.75,
    "D": 1.0, "F": 0.0
};

/* ---------- HELPERS ---------- */

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function matches(value, query) {
    return value.toLowerCase().includes(query.trim().toLowerCase());
}

/* ---------- DEPARTMENTS ---------- */

const deptList = document.getElementById("department-list");

if (deptList) {
    const search = document.getElementById("department-search");
    const count = document.getElementById("result-count");

    function renderDepartments() {
        const q = search.value;
        const shown = departments.filter(function (d) {
            return matches(d.name + " " + d.college + " " + d.programs, q);
        });

        deptList.textContent = "";
        count.textContent = shown.length + " department" + (shown.length === 1 ? "" : "s") + " found";

        if (shown.length === 0) {
            deptList.appendChild(el("p", "empty-state", "No department matches “" + q.trim() + "”. Try a shorter word."));
            return;
        }

        shown.forEach(function (d) {
            const card = el("article", "item-card");
            card.append(el("span", "tag", d.college), el("h3", "", d.name), el("p", "", d.programs));
            deptList.appendChild(card);
        });
    }

    search.addEventListener("input", renderDepartments);
    renderDepartments();
}

/* ---------- COURSES ---------- */

const courseBody = document.getElementById("course-body");

if (courseBody) {
    const search = document.getElementById("course-search");
    const semesterFilter = document.getElementById("semester-filter");
    const count = document.getElementById("result-count");
    const total = document.getElementById("ects-total");

    function renderCourses() {
        const shown = courses.filter(function (c) {
            const bySemester = semesterFilter.value === "All" || c.semester === semesterFilter.value;
            return bySemester && matches(c.code + " " + c.name, search.value);
        });

        courseBody.textContent = "";
        count.textContent = shown.length + " course" + (shown.length === 1 ? "" : "s") + " found";

        let sum = 0;
        shown.forEach(function (c) {
            sum += c.ects;
            const row = el("tr");
            [c.semester, c.name, c.code, String(c.ects)].forEach(function (value) {
                row.appendChild(el("td", "", value));
            });
            courseBody.appendChild(row);
        });

        if (shown.length === 0) {
            const row = el("tr");
            const cell = el("td", "", "No course matches your search.");
            cell.colSpan = 4;
            row.appendChild(cell);
            courseBody.appendChild(row);
        }

        total.textContent = "Total ECTS shown: " + sum;
    }

    search.addEventListener("input", renderCourses);
    semesterFilter.addEventListener("change", renderCourses);
    renderCourses();
}

/* ---------- GPA CALCULATOR ---------- */

const gpaRows = document.getElementById("gpa-rows");

if (gpaRows) {
    const result = document.getElementById("gpa-result");

    function addRow() {
        const row = el("div", "gpa-row");

        const name = el("input", "gpa-name");
        name.type = "text";
        name.placeholder = "Course name (optional)";
        name.setAttribute("aria-label", "Course name");

        const credit = el("input", "gpa-credit");
        credit.type = "number";
        credit.min = "0";
        credit.step = "0.5";
        credit.placeholder = "ECTS";
        credit.setAttribute("aria-label", "ECTS credits");

        const grade = el("select", "gpa-grade");
        grade.setAttribute("aria-label", "Grade");
        const blank = el("option", "", "Grade");
        blank.value = "";
        grade.appendChild(blank);
        Object.keys(gradePoints).forEach(function (g) {
            const o = el("option", "", g);
            o.value = g;
            grade.appendChild(o);
        });

        const remove = el("button", "btn-secondary", "Remove");
        remove.type = "button";
        remove.addEventListener("click", function () {
            row.remove();
        });

        row.append(name, credit, grade, remove);
        gpaRows.appendChild(row);
    }

    document.getElementById("add-row").addEventListener("click", addRow);

    document.getElementById("calculate").addEventListener("click", function () {
        let points = 0;
        let credits = 0;
        let skipped = 0;

        gpaRows.querySelectorAll(".gpa-row").forEach(function (row) {
            const c = parseFloat(row.querySelector(".gpa-credit").value);
            const g = row.querySelector(".gpa-grade").value;

            if (!isNaN(c) && c > 0 && g) {
                points += c * gradePoints[g];
                credits += c;
            } else {
                skipped++;
            }
        });

        if (credits === 0) {
            result.textContent = "Enter ECTS credits and a grade for at least one course.";
            return;
        }

        const semesterGpa = points / credits;
        let message = "Semester GPA: " + semesterGpa.toFixed(2);

        const prevCgpa = parseFloat(document.getElementById("prev-cgpa").value);
        const prevCredits = parseFloat(document.getElementById("prev-credits").value);

        if (!isNaN(prevCgpa) && !isNaN(prevCredits) && prevCredits > 0) {
            const cgpa = (prevCgpa * prevCredits + points) / (prevCredits + credits);
            message += "  |  New CGPA: " + cgpa.toFixed(2);
        }

        if (skipped > 0) {
            message += "  (" + skipped + " incomplete row" + (skipped === 1 ? "" : "s") + " ignored)";
        }

        result.textContent = message;
    });

    for (let i = 0; i < 5; i++) addRow();
}

/* ---------- CAMPUS ---------- */

const buildingList = document.getElementById("building-list");

if (buildingList) {
    const search = document.getElementById("building-search");
    const count = document.getElementById("result-count");

    function renderBuildings() {
        const shown = buildings.filter(function (b) {
            return matches(b.name + " " + b.type + " " + b.note, search.value);
        });

        buildingList.textContent = "";
        count.textContent = shown.length + " place" + (shown.length === 1 ? "" : "s") + " found";

        if (shown.length === 0) {
            buildingList.appendChild(el("p", "empty-state", "No building matches “" + search.value.trim() + "”."));
            return;
        }

        shown.forEach(function (b) {
            const card = el("article", "item-card");
            card.append(el("span", "tag", b.type), el("h3", "", b.name), el("p", "", b.note));
            buildingList.appendChild(card);
        });
    }

    search.addEventListener("input", renderBuildings);
    renderBuildings();
}
