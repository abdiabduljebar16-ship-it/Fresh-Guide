# Fresh-Guide — Academic Section

A standalone, responsive academic information portal for Jimma University, built with HTML5, CSS3, vanilla JavaScript, and JSON.

## Included pages

1. Departments
2. Courses
3. GPA & Department Placement
4. Academic Guide

**Academic FAQ is intentionally not included.**

## Run locally

Because the pages load JSON with `fetch()`, run the project through a local HTTP server instead of opening HTML files directly with `file://`.

### Option A: VS Code Live Server
1. Open this folder in VS Code.
2. Install the **Live Server** extension if needed.
3. Right-click `index.html`.
4. Choose **Open with Live Server**.

### Option B: Python
Open a terminal in this folder and run:

```bash
python -m http.server 5500
```

Then visit `http://localhost:5500`.

## Files

```text
fresh-guide-academics/
├── index.html
├── pages/
│   ├── departments.html
│   ├── courses.html
│   ├── placement.html
│   └── academic-guide.html
├── css/
│   └── style.css
├── js/
│   ├── shared.js
│   ├── departments.js
│   ├── courses.js
│   ├── placement.js
│   └── guide.js
└── data/
    ├── departments.json
    ├── courses.json
    ├── placement.json
    └── academic-guide.json
```

## Important integration note

This package is designed to be copied into your team's existing repository/branch. Before merging it, compare the shared header, footer, colors, and navigation with the main website and coordinate with the project leader. The team homepage is not replaced by this package.

If your team already has shared components or global styles, reuse/adapt them rather than keeping duplicate versions.

## Academic data and accuracy

- Department and program names are based on the supplied *First-Degree Departments and Academic Programs* research document. That document itself says current offerings and titles should be verified with the university Registrar. Entries marked `confirm` must not be presented as confirmed.
- Freshman course information is based on the 2024/2025 Undergraduate Catalogue research. Course combinations vary by degree program. Students must check their own curriculum and registration information.
- GPA/placement information is based on the supplied 2024/2025 catalogue research. Do not treat annual placement cut-points as permanent requirements. No single fixed department GPA cut-off was verified for every JU department.
- The supplied Student Academic Guide explains general concepts. Where the source does not give a complete current numerical regulation (for example, a university-wide probation threshold), this site says to confirm with the Registrar.
- Update the academic year and source links when the university publishes newer official information.

## Suggested next steps

1. Run the site and test all four pages.
2. Confirm current department/program names with official university pages.
3. Confirm course codes and ECTS against each degree curriculum.
4. Ask the Registrar/academic unit for the latest placement notice before adding annual cut-points.
5. Coordinate integration with the team's homepage and shared components.
