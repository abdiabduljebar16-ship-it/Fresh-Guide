# FreshGuide Integration Tracker - Week 4

**Maintained by:** Student 1 - Project Leader & UI/UX Designer
**Purpose:** Record module status, issues, decisions and test results during integration.

## 1. Module status

| Module | Owner | Status | Evidence |
| --- | --- | --- | --- |
| Homepage, design system | Student 1 | Done, PR open | `student-1-week-3` |
| Academic pages | Student 2 | In review, no approvals yet | PR #4 (`Academic-pages/`, 16 files) |
| Campus map | Student 3 | Merged | PR #2 (`campus-map.html`) |
| Community module | Student 4 | Not seen yet | To confirm |
| Backend, auth, API | Student 5 | Not seen yet | To confirm |

## 2. Homepage link map

| Homepage link | Target file | Owner | Exists in main? |
| --- | --- | --- | --- |
| Departments | `Academic-pages/pages/departments.html` | Student 2 | No (PR #4) |
| GPA and Placement | `Academic-pages/pages/placement.html` | Student 2 | No (PR #4) |
| Academic Resources | `Academic-pages/pages/academic-guide.html` | Student 2 | No (PR #4) |
| Course Catalog | `Academic-pages/pages/courses.html` | Student 2 | No (PR #4) |
| Campus Map, Buildings, Services | `campus-map.html` | Student 3 | Yes |
| Community cards | `community.html` | Student 4 | No |
| Login, Sign Up | `auth.html#login`, `auth.html#register` | Student 5 | No |

## 3. Issues

| ID | Issue | Owner | Status |
| --- | --- | --- | --- |
| I-01 | Duplicate `const` in `script.js` stopped all JavaScript | Student 1 | Fixed |
| I-02 | Commit `429db2a` ("frontend only", yared394) wrongly added 5 files in `public/` to `main`; PR #3 reverts it. Students 3 and 4 now also build inside `public/` | Yared, Students 3 and 4 | Open |
| I-03 | Homepage links are dead until modules 2, 4 and 5 are merged | Students 2, 4, 5 | Open |
| I-04 | PR #4 says "Jimma University"; the project name is Jimma Institute of Technology | Student 2 | Open |
| I-05 | PR #3 is an exact revert of `429db2a` (5 files, 561 lines). My "changes requested" review was a mistake: the deletions are the purpose of the revert | Student 1 | Open |
| I-06 | Homepage SRS items: tagline and official-information disclaimer added (commit fb984f0). Still open: "latest questions" and "important notices", which need Student 4 data and the Student 5 API | Student 1, Students 4 and 5 | Partly done |
| I-07 | `Academic-pages/css/style.css` and `campus-map.css` are separate stylesheets; colors and fonts must match the design system | Students 2, 3 | Open |
| I-08 | Information pages must show source and academic year for verified facts (SRS FR-05) | Students 2, 3 | Open |

## 4. Decisions

| ID | Decision | Reason |
| --- | --- | --- |
| D-01 | Branch names follow `student-N-week-N`; every change goes through a pull request with 2 approvals | Team workflow |
| D-02 | Student 1 owns the homepage, shared styles and design system; other modules stay with their owners | SRS section 3.3 |
| D-03 | Design system colors are Navy `#173653`, Teal `#168F91`, Warm Gold `#E9B65B`; font is Poppins | Original Week 2 design system and SRS section 6.1 |
| D-04 | Folder structure (root or `public/`) | Pending team decision (I-02) |

## 5. Test log

Tests follow SRS section 12.1. Result values: Pass, Fail, Blocked, Not run.

| Test ID | Scenario | Result | Notes |
| --- | --- | --- | --- |
| TC-01 | Open home page on phone and desktop | Pass | Phone browser and desktop browser via local server |
| NAV-01 | Every homepage link opens a page | Blocked | Waiting for modules (I-03) |
| UI-01 | Header, colors and fonts match on every page | Not run | Depends on I-07 |
| UI-02 | No horizontal scrolling at phone width | Pass | Tested on one phone |
| DT-01 | Desktop: full menu in one row, cards in 3 columns, footer in 4 columns | Pass | Desktop browser |
| DT-02 | Desktop: layout changes at about 992px and the hamburger menu appears below about 768px | Pass | Desktop browser, window resized |
| HP-01 | Hamburger menu opens, and closes after tapping a link | Pass | Phone |
| HP-02 | Search "courses" scrolls to Courses; "xyz" shows a message | Pass | Phone |
| HP-03 | Tagline appears below the title (FR-01) | Pass | Phone |
| HP-04 | Official-information disclaimer is visible above the footer (FR-28) | Pass | Phone |
