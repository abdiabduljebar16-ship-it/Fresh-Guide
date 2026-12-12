const ACADEMIC_NAV = [
  ["Departments", "pages/departments.html", "departments.html"],
  ["Courses", "pages/courses.html", "courses.html"],
  ["GPA & Placement", "pages/placement.html", "placement.html"],
  ["Academic Guide", "pages/academic-guide.html", "academic-guide.html"]
];

function renderSharedLayout() {
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");
  const path = window.location.pathname;
  const isSubpage = path.includes("/pages/");
  const links = ACADEMIC_NAV.map(([label, href, file]) => {
    const target = isSubpage ? href.replace("pages/", "") : href;
    const active = path.endsWith(file) ? "active" : "";
    return `<a class="${active}" href="${target}">${label}</a>`;
  }).join("");

  if (header) {
    header.innerHTML = `
      <header class="site-header">
        <div class="container header-inner">
          <a class="brand" href="${isSubpage ? "../index.html" : "index.html"}">
            <span class="brand-mark">FG</span>
            <span>Fresh-Guide<small>JIMMA UNIVERSITY</small></span>
          </a>
          <button class="menu-toggle" id="menu-toggle" aria-expanded="false" aria-controls="main-nav">Menu</button>
          <nav class="nav" id="main-nav" aria-label="Academic navigation">
            <a href="${isSubpage ? "../index.html" : "index.html"}">Home</a>${links}
          </nav>
        </div>
      </header>`;
    const toggle = document.getElementById("menu-toggle");
    const nav = document.getElementById("main-nav");
    toggle?.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }
  if (footer) {
    footer.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div><h3>Fresh-Guide</h3><p>A student-focused academic information section for Jimma University. Use official university notices for current and binding information.</p></div>
            <div><h3>Academic pages</h3>${ACADEMIC_NAV.map(([label, href]) => `<a href="${isSubpage ? href.replace("pages/", "") : href}">${label}</a>`).join("")}</div>
            <div><h3>Official sources</h3><a href="https://ju.edu.et/" target="_blank" rel="noopener">Jimma University</a><a href="https://ju.edu.et/registrar-office/" target="_blank" rel="noopener">Registrar Office</a><a href="https://ju.edu.et/senate-legislation/" target="_blank" rel="noopener">Senate Legislation</a></div>
          </div>
          <div class="copyright">© ${new Date().getFullYear()} Fresh-Guide student project. Not an official Jimma University publication.</div>
        </div>
      </footer>`;
  }
}
document.addEventListener("DOMContentLoaded", renderSharedLayout);

async function loadJSON(relativePath) {
  const response = await fetch(relativePath);
  if (!response.ok) throw new Error(`Could not load ${relativePath} (${response.status})`);
  return response.json();
}
