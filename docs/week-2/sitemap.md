# FreshGuide Website Sitemap

**Project:** FreshGuide
**Institution:** Jimma Institute of Technology
**Prepared by:** Student 1 - Project Leader & UI/UX Designer
**Version:** Updated to match the implemented website (Week 3)

## Pages and files

| Page | File | Main content |
| --- | --- | --- |
| Home | `index.html` | Hero with search, Academics, Courses, Campus and Community sections, footer |
| Departments | `departments.html` | Searchable list of departments |
| Courses | `courses.html` | Course table with semester filter and ECTS total |
| GPA and Placement | `gpa.html` | GPA / CGPA calculator, placement info, academic resources |
| Campus | `campus.html` | Campus map, buildings and facilities, student services |
| Student Community | `community.html` | Ask a question, browse by topic, recent questions |
| Login | `login.html` | Login form |
| Sign Up | `register.html` | Account creation form |

## Structure

```
Home (index.html)
├── Academics  ──► departments.html, gpa.html, gpa.html#resources
├── Courses    ──► courses.html
├── Campus     ──► campus.html#map, #buildings, #services
├── Community  ──► community.html#share, #discussions, #recent-questions
├── Login      ──► login.html
└── Sign Up    ──► register.html
```

## Shared files

| Type | File | Used by |
| --- | --- | --- |
| CSS | `css/style.css` | All pages |
| CSS | `css/auth.css` | All pages |
| CSS | `css/community.css` | Community, Departments, Courses, GPA, Campus |
| CSS | `css/pages.css` | Departments, Courses, GPA, Campus |
| JS | `js/script.js` | All pages (menu, search, active link, login and sign up forms) |
| JS | `js/community.js` | Community |
| JS | `js/pages.js` | Departments, Courses, GPA, Campus |

## Not built yet

- Administration (user, content and report management, moderation dashboard)
- User profile
- Answers and comments on questions (needs a backend)
- Official information sources page

## Design principles

- Responsive design
- Simple navigation
- Accessible interface
- Consistent typography and colors
- Clear separation of official information and peer advice

**Status:** Implemented front end - Week 3
