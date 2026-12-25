document.addEventListener("DOMContentLoaded", async () => {
  const list = document.getElementById("department-list");
  const search = document.getElementById("department-search");
  const filter = document.getElementById("unit-filter");
  const count = document.getElementById("department-count");
  let units = [];
  try {
    const data = await loadJSON("../data/departments.json");
    units = data.units;
    filter.innerHTML += units.map((u, i) => `<option value="${i}">${u.name}</option>`).join("");
    render();
    search.addEventListener("input", render);
    filter.addEventListener("change", render);
  } catch (error) { list.innerHTML = `<div class="empty">${error.message}</div>`; }

  function render() {
    const q = search.value.trim().toLowerCase();
    const selected = filter.value;
    const filtered = units.map((unit, index) => ({...unit, index})).filter(unit => selected === "all" || String(unit.index) === selected)
      .map(unit => ({...unit, departments: unit.departments.filter(dep =>
        [dep.name, dep.description, dep.programs].join(" ").toLowerCase().includes(q)
      )})).filter(unit => unit.departments.length);
    const total = filtered.reduce((sum, unit) => sum + unit.departments.length, 0);
    count.textContent = `${total} department${total === 1 ? "" : "s"} found`;
    if (!filtered.length) { list.innerHTML = `<div class="empty">No departments match your search.</div>`; return; }
    list.innerHTML = filtered.map(unit => `
      <article class="unit-card">
        <div class="unit-head"><div><h2>${escapeHTML(unit.name)}</h2><p>${escapeHTML(unit.description)}</p></div><span class="pill">${escapeHTML(unit.area)}</span></div>
        <div class="department-grid">${unit.departments.map(dep => `
          <div class="department">
            <h3>${escapeHTML(dep.name)}</h3><p>${escapeHTML(dep.description)}</p>
            <p class="program"><strong>Program:</strong> ${escapeHTML(dep.programs)}</p>
            ${dep.status === "confirm" ? `<span class="status">Confirm title / offering</span>` : ""}
          </div>`).join("")}</div>
      </article>`).join("");
  }
});
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
