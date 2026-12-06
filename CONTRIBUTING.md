# Contributing to Banyan

Thanks for helping. This is a design project first: every change should make
the product **easier for a non-technical school person**, not just prettier.

## Before you start

1. Read [DESIGN.md](DESIGN.md). It takes five minutes and explains the colours,
   fonts, personas and rules you'll be working with.
2. Pick an issue from the **Issues** tab, or open one describing what you want
   to change and *which persona it helps*.

## Workflow

1. Create a branch from `main`: `git checkout -b your-name/short-description`
2. Make the change. Run it locally with `python3 -m http.server 4173`.
3. Check it on a phone-sized window (about 375 px wide) as well as desktop.
4. Open a pull request. The template will ask you a few questions.

`main` should always work. Don't push to it directly.

## The checklist every change must pass

**People**
- [ ] Which persona does this help? (Principal, teacher, office, parent, student)
- [ ] Could Mrs. Iyer from the office use it without training?

**Words**
- [ ] Every icon has a visible word next to it.
- [ ] Buttons say exactly what happens ("Send reminder", not "Submit").
- [ ] The confirmation message uses the same verb as the button.
- [ ] School words, not system words ("Fees", not "Fee head").

**Look**
- [ ] Only colours from `base.css`. Yellow (`--pencil`) only for "needs you".
- [ ] Red and green always come with a word or icon too.
- [ ] Touch targets are at least 48 px tall.
- [ ] Text contrast is at least 4.5 : 1.

**Motion**
- [ ] Motion only answers an action (tap, save, open) — no decoration.
- [ ] Works with "reduce motion" turned on.

**Safety**
- [ ] Anything that goes to parents shows a preview and a confirm step.

## Code style

- Plain HTML, CSS and JavaScript. No frameworks or build tools without a
  discussion in an issue first.
- Use the CSS variables in `assets/css/base.css`; don't hard-code new colours.
- New screen in the app? Add a `VIEWS.yourScreen` function in
  `assets/js/app.js` and add it to `SECTIONS` and `ROLE_NAV`.
- New demo content goes in `assets/js/data.js`.
- Keep comments that explain *why*, not *what*.
