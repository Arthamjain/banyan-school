# Banyan — school management, designed for people who'd rather be teaching

Banyan is a **design prototype** for school management and learning management
software (SMS + LMS). It is a dummy site: a marketing page and a clickable demo
app, filled with a made-up school. Nothing is saved or sent.

**See it live:** <https://arthamjain.github.io/banyan-school/>
(every push to `main` updates the live site within a minute or two).

The goal of this project is a shared understanding of *how school software
should look and feel* for principals, teachers, office staff and parents who
are not very comfortable with technology.

- **Why it looks this way:** read [DESIGN.md](DESIGN.md) — personas, colour,
  type, motion and writing rules, with the reasoning for each.
- **How to help:** read [CONTRIBUTING.md](CONTRIBUTING.md).

## What's inside

| Page | What it shows |
|---|---|
| `index.html` | The Banyan website: an animated "Today" board, a role switcher (principal, teacher, office, parent), a school day timeline, the six jobs, and our design promises. |
| `app.html` | The demo app. Switch role with **Viewing as**. Try: taking attendance, sending fee reminders (with preview), posting homework, writing to parents, approving a notice, finding a substitute. |

Useful demo links:
- `app.html?role=principal` — the principal's Today screen
- `app.html?role=teacher#attendance` — take attendance for Class 6B
- `app.html?role=office#fees` — fees and reminders
- `app.html?role=parent` — a parent with two children

## Run it

There is no build step. Either open `index.html` in a browser, or serve the
folder (recommended, so links behave like the real site):

```bash
python3 -m http.server 4173
```

Then open <http://localhost:4173>.

## Project layout

```
index.html            the website
app.html              the demo app shell
assets/css/base.css   design tokens (colours, type, radius) + shared pieces
assets/css/landing.css
assets/css/app.css
assets/js/icons.js    the icon set + the toast helper
assets/js/data.js     the made-up school (edit this to try other content)
assets/js/app.js      the demo app: one function per screen
assets/js/landing.js  the website's animation and role tabs
DESIGN.md             the design thinking behind all of it
```

## Built with

Plain HTML, CSS and JavaScript. Fonts: Bricolage Grotesque and Atkinson
Hyperlegible from Google Fonts. No frameworks, so anyone can open a file and
change it.

All names, schools and numbers are fictional.
