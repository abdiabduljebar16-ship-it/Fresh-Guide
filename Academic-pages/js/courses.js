document.addEventListener("DOMContentLoaded", async () => {
  const list = document.getElementById("course-list");
  const search = document.getElementById("course-search");
  const semester = document.getElementById("semester-filter");
  const count = document.getElementById("course-count");
  let courses = [];
  try {
    const data = await loadJSON("../data/courses.json");
    courses = data.courses;
    render();
    search.addEventListener("input", render);
    semester.addEventListener("change", render);
  } catch (error) { list.innerHTML = `<div class="empty">${error.message}</div>`; }

  function render() {
    const q = search.value.trim().toLowerCase();
    const s = semester.value;
    const results = courses.filter(c => (s === "all" || String(c.semester) === s) &&
      [c.code, c.title, c.description, c.note].join(" ").toLowerCase().includes(q));
    count.textContent = `${results.length} course${results.length === 1 ? "" : "s"} found`;
    if (!results.length) { list.innerHTML = `<div class="empty">No courses match your search.</div>`; return; }
    list.innerHTML = results.map(c => `
      <article class="course-card">
        <div class="course-top"><span class="course-code">${escapeHTML(c.code)}</span><span class="ects">${c.ects} ECTS${c.ects === 0 ? " · Pass/Fail" : ""}</span></div>
        <h3>${escapeHTML(c.title)}</h3><p>${escapeHTML(c.description)}</p>
        <p class="small muted">${escapeHTML(c.note)}</p>
        <div class="course-meta"><span>Semester ${c.semester}</span><span>2024/2025 source</span></div>
      </article>`).join("");
  }
});
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
