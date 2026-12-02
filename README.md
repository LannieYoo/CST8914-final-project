# Ottawa College Shop

Final group project for CST8914 Accessible by Design (Group 3).

Ottawa College Shop is a small single page application (SPA) for a made-up online shop. It is built with plain HTML, CSS and JavaScript. It does not use any library or framework, and it has no backend.

## How to run the site

- Online: open the GitHub Pages address of this repository.
- On your computer: download or clone the repository and open `index.html` in a browser. No install step is needed.

## Views

| View | Address | What it has |
|---|---|---|
| Home | `?view=home` | Short introduction, shop picture, links to the other views |
| Products | `?view=products` | Product list, category filter, sale switch, product details dialog |
| Help | `?view=help` | Shipping and returns questions that show and hide their answers |
| Sign up | `?view=signup` | Sign-up form with error messages and a success message |

## Required features

- **Four views**: Home, Products, Help and Sign up. Only the main content changes. The page does not reload.
- **SPA navigation**: the current view has `aria-current="page"` in the menu. When the view changes, the page title changes and focus moves to the heading of the new view. Each view change is added to the browser history (`history.pushState`), so browser Back and Forward work. On page load focus is not moved, so the first Tab goes to the skip link.
- **Component 1, show/hide**: the questions on the Help view, and "Ask for a product (optional)" in the Sign up form. Each one is a button with `aria-expanded` and `aria-controls`.
- **Component 2, modal dialog (lightbox)**: "View details" on the Products view opens a native `<dialog>` with a larger picture, the details and the price. Focus goes to the Close button and stays inside the dialog. Esc or the Close button closes it, and focus goes back to the button that opened it.
- **Switch**: "Show sale items only" on the Products view is a checkbox with `role="switch"`.
- **Form**: the Sign up view has a text field, an email field, a select, a checkbox and an optional text area. It has visible labels, required fields, a hint, an error message under each field, an error summary with links, and a success message. A field is checked when the user changes it and leaves it. All fields are checked when the user presses Enter or the Create account button. If there are errors, focus moves to the error summary, and each link in it goes to the field. The summary has `role="alert"`, so a screen reader reads it. After a successful submit, the message "Thank you ..." appears in a `role="status"` region and focus stays on the button.
- **Dynamic update**: when the filter changes, the text "6 products shown." changes. It has `role="status"`, so a screen reader announces it and focus does not move.
- **Structure**: skip link, `header`, `nav`, `main`, `footer`, one `h1` in each view, headings in order, alternative text for every image.
- **Reflow**: the layout becomes one column on a narrow screen. No content is lost at 200% text size, 400% zoom or 320 CSS pixels.

## Keyboard

| Key | What it does |
|---|---|
| Tab / Shift + Tab | Move to the next or previous link, button or field |
| Enter | Follow a link, press a button, submit the form |
| Space | Press a button, turn the switch or the checkbox on and off |
| Up / Down arrow | Change the value of a select |
| Esc | Close the product details dialog |

## Files

```
index.html      all four views and the dialog
css/styles.css  styles
js/app.js       navigation, show/hide, filter, dialog, form
img/            pictures (SVG)
```

## Testing tools

axe DevTools, WAVE, Accessibility Insights for Web, NVDA, keyboard only, a colour contrast checker, and browser zoom.
