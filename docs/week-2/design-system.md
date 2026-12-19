# FreshGuide Design System

**Project:** FreshGuide
**Institution:** Jimma Institute of Technology
**Prepared by:** Student 1 - Project Leader & UI/UX Designer
**Version:** Updated to match the implemented website (Week 3)

## 1. Design Overview

FreshGuide uses a clean, simple and responsive design. It helps students find academic information, campus resources and student community discussions easily. Official information and student advice are always clearly separated.

## 2. Color Palette

| Color name | Hex code | Usage |
| --- | --- | --- |
| Navy Blue | `#173653` | Header, footer, headings, icon boxes |
| Sky Blue | `#16B8F9` | Primary buttons, accents, focus outline |
| Sky Blue (hover) | `#0DA5E0` | Button hover state |
| Link Blue | `#087FA5` | Text links (readable on white) |
| Light Background | `#F5F7FA` | Page and alternating section background |
| White | `#FFFFFF` | Cards and content areas |
| Dark Text | `#263445` | Main text |
| Muted Text | `#667085` | Descriptions and helper text |
| Border | `#E5EAF0` | Card and panel borders |
| Footer Text | `#CBD5E1` | Text on navy background |
| Error Red | `#B42318` | Form errors and "no match" messages |
| Success Green | `#067647` | Form success messages |

Changes from Week 2: Teal `#168F91` and Warm Gold `#E9B65B` were replaced by Sky Blue `#16B8F9` and Link Blue `#087FA5` during implementation.

## 3. Typography

- Font: Poppins (Google Fonts), weights 400, 500, 600 and 700
- Fallback font: sans-serif
- Hero heading: 48px (36px tablet, 29px phone)
- Section headings: 32px (26px phone)
- Card headings: 19px
- Body and card text: 14-15px with line height 1.6-1.8

## 4. Buttons

**Primary button** (Search, Sign Up, Log in, Create account, Post question, Calculate GPA)
- Background: Sky Blue, text: Navy Blue
- Hover: darker Sky Blue
- Radius: 6px

**Secondary button** (Add course, Remove)
- Background: White, text and border: Navy Blue

**Filter buttons** (Community topics)
- Pill shape; selected state is Navy Blue with white text (`aria-pressed`)

## 5. Navigation

- Navy header with logo, five links (Home, Academics, Courses, Campus, Community) and Login / Sign Up
- Active link on the home page is highlighted in Sky Blue while scrolling
- Below 768px the links collapse into a hamburger menu
- All other pages use the same header, with links pointing to `index.html#section`

## 6. Layout and Components

- Cards on a 3-column grid (2 columns below 992px, 1 column below 576px)
- Card: white or light background, 1px border, 10px radius, 30px padding, small lift on hover
- Section spacing: 80px top and bottom (60px on phones), 7% side padding (5% on phones)
- Panels (Community, GPA, Campus pages): white box with 28px padding
- Notice box: white, with a Sky Blue left border, used to flag sample data
- Tables scroll horizontally inside their own container on small screens

## 7. Forms

- Every input has a visible label
- Errors appear under the field in red, with `aria-invalid` set
- Success and status messages use `role="status"`
- Forms are checked in the browser before submission (email format, password of 8+ characters, matching passwords)

## 8. Responsive Design

Breakpoints: 992px (tablet), 768px (hamburger menu), 576px (phone), 480px (small phone).
The layout adjusts to each size with no horizontal page scrolling.

## 9. Accessibility

- Sky Blue focus outline on links, buttons and inputs
- `aria-label`, `aria-expanded` and `aria-controls` on the menu button
- Search results and form errors announced through `role="status"` and `role="alert"`
- Descriptive page titles and a meta description on each page
- Muted text and link colors chosen for readable contrast on white

## 10. Status

Implemented design. Colors and typography above match `css/style.css`.
