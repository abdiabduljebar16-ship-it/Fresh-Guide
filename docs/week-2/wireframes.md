# FreshGuide Website Wireframes

**Project:** FreshGuide
**Prepared by:** Student 1 - Project Leader & UI/UX Designer
**Version:** Updated to match the implemented website (Week 3)

## 1. Home Page (`index.html`)

```
+--------------------------------------------------+
| FreshGuide  [Menu on phones]    Login | Sign Up  |
| Home | Academics | Courses | Campus | Community  |
+--------------------------------------------------+
|        JIMMA INSTITUTE OF TECHNOLOGY             |
|           Welcome to FreshGuide                  |
|   [ What are you looking for?......][Search]     |
|        (message appears here if no match)        |
+--------------------------------------------------+
| Academic Information                             |
| [Departments] [GPA & Placement] [Resources]      |
+--------------------------------------------------+
| Explore Courses                                  |
| [Course Catalog] [Semesters] [Credits]           |
+--------------------------------------------------+
| Campus Information                               |
| [Campus Map] [Buildings] [Student Services]      |
+--------------------------------------------------+
| Student Community                                |
| [Recent Questions] [Discussions] [Share]         |
+--------------------------------------------------+
| Footer: About | Quick Links | Resources | Contact|
+--------------------------------------------------+
```

## 2. Departments (`departments.html`)

```
+--------------------------------------------------+
| Header                                           |
+--------------------------------------------------+
| Departments                                      |
| [ Search departments......................... ]  |
| 4 departments found                              |
| [Department card]  [Department card]             |
| [Department card]  [Department card]             |
+--------------------------------------------------+
```

## 3. Courses (`courses.html`)

```
+--------------------------------------------------+
| Courses                                          |
| [ Search course or code...... ] [Semester v]     |
| Semester | Course          | Code | ECTS         |
| Sem 1    | Course name     | TBD  | 5            |
| Sem 2    | Course name     | TBD  | 5            |
| Total ECTS shown: 25                             |
+--------------------------------------------------+
```

## 4. GPA and Placement (`gpa.html`)

```
+--------------------------------------------------+
| GPA and Placement                                |
| GPA calculator                                   |
| [Course name] [ECTS] [Grade v] [Remove]  x5      |
| [Previous CGPA]    [Previous total ECTS]         |
| [Add course]  [Calculate GPA]                    |
| Result: Semester GPA / New CGPA                  |
+--------------------------------------------------+
| Department placement (rules to be added)         |
+--------------------------------------------------+
| Academic resources (links)                       |
+--------------------------------------------------+
```

## 5. Campus (`campus.html`)

```
+--------------------------------------------------+
| Campus                                           |
| Campus map     [ Map image / placeholder ]       |
| Buildings and facilities                         |
| [ Search buildings............. ]                |
| [Building card]   [Building card]                |
| Student services (list)                          |
+--------------------------------------------------+
```

## 6. Student Community (`community.html`)

```
+--------------------------------------------------+
| Student Community                                |
| Ask a question                                   |
| [Question........] [Category v] [Details....]    |
| [Post question]                                  |
+--------------------------------------------------+
| Browse by topic                                  |
| (All) (Academics) (Courses) (Campus) (Other)     |
+--------------------------------------------------+
| Recent questions                                 |
| Title / category / asker / details               |
| Note: peer advice, not official information      |
+--------------------------------------------------+
```

## 7. Login (`login.html`)

```
+--------------------------------------------------+
| Header                                           |
|            +-----------------------+             |
|            | Log in                |             |
|            | Email    [..........] |             |
|            | Password [..........] |             |
|            | [ Log in ]            |             |
|            | New? Create an account|             |
|            +-----------------------+             |
+--------------------------------------------------+
```

## 8. Sign Up (`register.html`)

```
+--------------------------------------------------+
| Header                                           |
|            +-----------------------+             |
|            | Create your account   |             |
|            | Full name [.........] |             |
|            | Email     [.........] |             |
|            | Password  [.........] |             |
|            | Confirm   [.........] |             |
|            | [ Create account ]    |             |
|            | Have an account? Log in|            |
|            +-----------------------+             |
+--------------------------------------------------+
```

## 9. Design Notes

- Same header on every page; the footer is on the home page
- Responsive: the menu collapses below 768px, cards stack on phones
- Pages with sample data show a notice box
- Student answers are labelled as peer advice, separate from official information

**Status:** Implemented front end - Week 3
