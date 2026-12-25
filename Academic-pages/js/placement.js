document.addEventListener("DOMContentLoaded", async () => {
  try {
    const data = await loadJSON("../data/placement.json");
    document.getElementById("placement-criteria").innerHTML = data.criteria.map(item => `
      <div class="criterion"><strong>${escapeHTML(item.title)}</strong><p>${escapeHTML(item.description)}</p></div>`).join("");
    document.getElementById("jit-notes").innerHTML = `<ul>${data.jit.map(note => `<li>${escapeHTML(note)}</li>`).join("")}</ul>`;
  } catch (error) {
    document.getElementById("placement-criteria").textContent = error.message;
  }
  setupCalculator("gpa", "gpa-rows", "gpa-result", "course");
  setupCalculator("cgpa", "cgpa-rows", "cgpa-result", "semester");
});

function setupCalculator(prefix, containerId, resultId, rowType) {
  const container = document.getElementById(containerId);
  const result = document.getElementById(resultId);
  const add = document.getElementById(`add-${prefix}-row`);
  const calculate = document.getElementById(`calculate-${prefix}`);
  let rowCount = 0;

  function addRow() {
    rowCount++;
    const row = document.createElement("div");
    row.className = "calc-row";
    const firstLabel = rowType === "course" ? "Grade point" : "Semester GPA";
    const secondLabel = rowType === "course" ? "ECTS / credit" : "Total credits";
    row.innerHTML = `
      <label>${firstLabel}<input type="number" min="0" max="4" step="0.01" class="value-a" placeholder="e.g. 3.50" required></label>
      <label>${secondLabel}<input type="number" min="0" step="0.5" class="value-b" placeholder="e.g. 5" required></label>`;
    container.appendChild(row);
  }
  addRow(); addRow();
  add.addEventListener("click", addRow);
  calculate.addEventListener("click", () => {
    const rows = [...container.querySelectorAll(".calc-row")];
    let weighted = 0, credits = 0;
    for (const row of rows) {
      const a = Number(row.querySelector(".value-a").value);
      const b = Number(row.querySelector(".value-b").value);
      if (!row.querySelector(".value-a").value || !row.querySelector(".value-b").value || !Number.isFinite(a) || !Number.isFinite(b) || a < 0 || a > 4 || b <= 0) {
        result.textContent = "Enter valid values in every row. Grade point/GPA: 0–4; credits must be greater than 0.";
        return;
      }
      weighted += a * b; credits += b;
    }
    result.textContent = `${prefix.toUpperCase()}: ${(weighted / credits).toFixed(2)}  ·  Total credits: ${credits}`;
  });
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
