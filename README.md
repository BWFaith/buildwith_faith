# Buildwith_Faith website

17 pages: index, about, services, 6 service pages, portfolio, process, why-us, testimonials, pricing (quote calculator + booking), consultation, faq, contact.
Open `index.html` to preview. Shared files: `css/style.css`, `js/main.js`, `js/config.js`.

## 1. Edit your details
Open `js/config.js` and set owner email, WhatsApp, phone, Upwork link, Google Calendar link.

## 2. Emails (client + owner copy)
Static sites cannot send email alone. Use EmailJS (free tier):
1. Create an account at emailjs.com, add an email service, copy the Service ID and Public Key.
2. Create one template using these variables: `{{subject}}`, `{{client_name}}`, `{{message}}`, and set the "To email" field to `{{to_email}}`.
3. Paste the IDs in `js/config.js`. The site sends one email to the client and one to `ownerEmail`.
Until configured, forms fall back to opening the visitor's email app.

## 3. Google Calendar consultations
In Google Calendar, create an "Appointment schedule" (30/60 min). Paste its booking link in `gcalBooking`. After the consultation form is sent, the visitor is taken to that page to pick a slot; Google emails both of you automatically.

## 4. Images and portfolio
Gray-purple boxes are image placeholders: replace each `<div class="ph">` with an `<img>`. Portfolio links point to https://example.com; edit `PF` and the `href` in `build.py`, or search/replace in the HTML files.
Hero background: add `background-image` to `.hero` in `style.css` (the dark overlay is already there).

## 5. Regenerating
Pages come from `build.py` (`python3 build.py`). You can also edit the HTML directly.
