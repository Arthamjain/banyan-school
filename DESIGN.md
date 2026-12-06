# Banyan — design thinking

Banyan is a dummy school management + learning management product. This file
records *why* the design looks and behaves the way it does, so anyone who joins
the repo can make changes that fit.

The name: the banyan tree sits in the courtyard of countless schools. It is
shade, a meeting place, and something that keeps growing from its own roots.
That is the feeling the product should give a school: steady, sheltering,
growing.

---

## 1. Who we are designing for (personas)

Every screen is checked against these five people. If one of them would get
stuck, the screen is not done.

| Persona | Who they are | What they fear | What Banyan must do for them |
|---|---|---|---|
| **Mrs. Kavita Rao, Principal** (54) | Runs a 900-student CBSE school. Uses WhatsApp daily, avoids spreadsheets. | Finding out about a problem from an angry parent first. | Show *today* in one glance and surface only what needs her. |
| **Mr. Imran Sheikh, Class teacher 6B** (31) | Teaches Maths to 4 sections, takes attendance on his phone between periods. | Losing 10 minutes of every class to admin. | Attendance in under 30 seconds. Homework posted in 3 taps. |
| **Mrs. Lakshmi Iyer, Office & accounts** (46) | Handles fees, admissions, certificates. Was trained on paper registers. | Pressing the wrong button and sending something to every parent. | Plain words, confirmation before anything goes out, undo where possible. |
| **Mr. Rakesh Verma, Parent** (40) | Shopkeeper, two children in the school, reads on a small Android phone. | Missing a fee date or a PTM. | One screen per child: attendance, homework, fees, messages. Large text. |
| **Aarav, Student, Class 6** (11) | Shares a phone with a sibling. | Not knowing what is due tomorrow. | A clear "due tomorrow" list. Nothing else in the way. |

A sixth perspective is used in reviews: **the collaborator** who opens this
repo for the first time. The code is plain HTML, CSS and JavaScript with no
build step so a designer or a student can change it on day one.

---

## 2. What the trend is, and where we step away from it

**The common pattern** in school ERP / LMS software (2024–2026):
- A dense admin dashboard: a grid of identical cards, each with a big number,
  a tiny label and a chart nobody reads.
- Twenty-plus items in a sidebar, labelled with system words
  ("Fee Head Configuration", "Student Master").
- Blue/purple SaaS gradients that could belong to any product.
- Icons with no text, which non-technical staff cannot decode.

**What we keep:** a left navigation, clear status colours, mobile-first
layouts, a dashboard home.

**Where we step away:**
1. **"Today", not "Dashboard."** The home screen answers *what needs me right
   now?* — the bell schedule for the day and a short list of things to act on.
   Numbers appear only when they lead to an action.
2. **Every icon has a word next to it.** Always. Icons help recognition, words
   remove guessing.
3. **Six jobs, not sixty menu items.** Attendance, Fees, Homework & lessons,
   Messages, Timetable, Report cards. Advanced settings live elsewhere.
4. **A school colour palette**, taken from objects in a school, instead of a
   tech-company gradient.

---

## 3. Colour — taken from the school itself

| Token | Hex | Where it comes from | What it means in the UI |
|---|---|---|---|
| `--chalkboard` | `#1F4A3A` | The green board in every classroom | Brand, navigation, primary buttons |
| `--pencil` | `#F5B82E` | The yellow pencil / school bus | "Needs you" — the only attention colour |
| `--paper` | `#F4F7FB` | Notebook paper, slightly cool | Page background |
| `--ink` | `#17222E` | Fountain-pen ink | Body text |
| `--sky` | `#DCE8F7` | The ruled blue lines in a notebook | Calm surfaces, learning (LMS) areas |
| `--leaf` | `#2E8B5E` | The banyan leaf | Done / present / paid |
| `--rose` | `#C8364F` | The red correction pen | Absent / overdue / errors — never decoration |

Rules:
- Yellow means *act on this*. If everything is yellow, nothing is.
- Red and green are always paired with a word or an icon (never colour alone),
  for colour-blind users.
- Text contrast is at least 4.5 : 1 everywhere (WCAG AA).

## 4. Type

- **Bricolage Grotesque** for headings. Friendly, a little hand-made, has
  personality without being childish — fits a school, not a bank.
- **Atkinson Hyperlegible** for everything else. It was designed by the
  Braille Institute so that letters like `l`, `I` and `1` can never be
  confused. That matters when the reader is a 54-year-old principal on a
  phone in sunlight.
- Base size is 18px (larger than the usual 16px). A **text-size switch**
  (A / A+ / A++) sits in the app's top bar, not buried in settings.

## 5. Motion

One orchestrated moment on the landing page: the "Today" board fills itself in
as if the school morning is happening — the bell marker moves to the current
period, classes report attendance one by one, and the ring fills.

Everywhere else, motion only *answers an action*:
- Tap a student → their chip flips to "Absent" so you see what changed.
- Save → a toast slides up saying exactly what happened ("Attendance saved for
  Class 6B").
- Send reminder → the button turns into a green "Reminder sent".

`prefers-reduced-motion` turns all of it off.

## 6. Writing rules

- Use the school's words, not the system's: "Fees", not "Fee Head"; "Parents",
  not "Guardians Module".
- A button says exactly what happens: "Save attendance", "Send reminder",
  "Post homework". The toast repeats the same verb.
- Errors tell you what to do next. Empty screens invite the next action.

## 7. Interaction rules for non-technical users

- Touch targets are at least 48 × 48 px.
- Nothing is sent to parents without a preview and a confirm step.
- No hover-only information; everything is visible or one tap away.
- The current page is always shown in the navigation and the page title.
- Keyboard focus is always visible (a thick pencil-yellow ring).
