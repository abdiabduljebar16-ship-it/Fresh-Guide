document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("guide-topics");
  try {
    const data = await loadJSON("../data/academic-guide.json");
    container.innerHTML = data.topics.map((topic, index) => `
      <article class="guide-item">
        <button class="guide-toggle" type="button" aria-expanded="${index === 0}" aria-controls="guide-panel-${index}">
          <span>${escapeHTML(topic.title)}</span><span aria-hidden="true">${index === 0 ? "−" : "+"}</span>
        </button>
        <div class="guide-content" id="guide-panel-${index}" ${index === 0 ? "" : "hidden"}>
          ${topic.paragraphs.map(p => `<p>${escapeHTML(p)}</p>`).join("")}
        </div>
      </article>`).join("");
    container.querySelectorAll(".guide-toggle").forEach(button => {
      button.addEventListener("click", () => {
        const panel = document.getElementById(button.getAttribute("aria-controls"));
        const expanded = button.getAttribute("aria-expanded") === "true";
        button.setAttribute("aria-expanded", String(!expanded));
        panel.hidden = expanded;
        button.lastElementChild.textContent = expanded ? "+" : "−";
      });
    });
  } catch (error) { container.innerHTML = `<div class="empty">${error.message}</div>`; }
});
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
