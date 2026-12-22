# Thakre Aadiwasi Aashram Shala (ठाकरे आदिवासी आश्रम शाळा)

A fast, lightweight, zero-cost, mobile-first static website designed for rural 3G/4G networks. Built with pure HTML, CSS, and vanilla JavaScript — **no backend, no database, and no build step required**.

- **Marathi-first (`mr`)** default language with a persistent **मराठी | English** toggle.
- **Printable A4 layouts** for the Admission Document Checklist, full Notice Board, and individual Notices.
- **Data-saver friendly**: no auto-playing videos, no heavy JS frameworks, lazy-loaded images, and click-to-load OpenStreetMap embed.

---

## Project Structure

```text
thakre-aadiwasi-aashram-shala/
├── index.html          # Semantic HTML5 layout
├── styles.css          # Mobile-first & A4 @media print styles
├── app.js              # Bilingual renderer, filters, checklist & map loader
├── data/
│   └── content.json    # Single central file for ALL school content
├── assets/
│   ├── images/         # Put compressed school photos here
│   └── docs/           # Put PDF circulars/notices here
└── README.md
```

---

## 1. Where to Fill in Real School Details

Open **`data/content.json`** in any text editor and search for `[PLACEHOLDER:`. Every value has both `"mr"` (Marathi) and `"en"` (English) fields so both languages stay in sync.

Key fields to update:
- **School basics**: Grades offered, visiting hours (`hero.quickFacts`)
- **About & Trust**: Founding history, Headmaster name/message, Trust name & registration number, SMC details, UDISE code, board affiliation, ITDP office (`about`)
- **Hostel & Welfare**: Warden names/numbers, drinking water/sanitation note, PHC medical tie-up, scholarship schemes (`academics`)
- **Admissions**: Eligibility criteria, guardian visiting/pickup timings (`admissions`)
- **Notices**: Dates, titles, summaries, and optional `pdfUrl` links (`notices.items`)
- **Disclosures & Contact**: Mandatory disclosures table, full address, rural landmarks/nearest bus stop, real phone numbers (`phoneDisplay`, `phoneHref`), WhatsApp number (`whatsappNumber` without `+`, e.g., `919876543210`), and exact OpenStreetMap `bbox` / Google Maps link (`contact`).

> **Tip:** Validate JSON after editing (e.g., watch for missing commas or quotes) before publishing.

---

## 2. How to Add Photos & PDF Circulars

### Adding Photos
1. Resize/compress photos so each file is **under 150 KB** (ideal for rural mobile data; e.g., 800px wide JPEG or WebP).
2. Save them inside `assets/images/` (e.g., `campus.jpg`, `classroom.jpg`, `hostel.jpg`, `events.jpg`).
3. In `data/content.json`, find `notices.galleryItems` and set `"imageUrl"`, for example:
   ```json
   {
     "title": { "mr": "शाळेची इमारत व परिसर", "en": "School Campus & Building" },
     "caption": { "mr": "शाळेचे मुख्य प्रवेशद्वार व परिसर", "en": "Main entrance and campus" },
     "imageUrl": "assets/images/campus.jpg"
   }
   ```

### Adding PDF Circulars
1. Save PDF notices inside `assets/docs/` (e.g., `assets/docs/admission-2026-27.pdf`).
2. In `data/content.json`, find the notice inside `notices.items` and set `"pdfUrl"`:
   ```json
   "pdfUrl": "assets/docs/admission-2026-27.pdf"
   ```
   The site automatically replaces the `"PDF Circular (Soon)"` badge with an active **Download PDF** button.

---

## 3. Preview Locally

Because `app.js` loads `data/content.json` using `fetch()`, open the site via a simple local HTTP server (double-clicking `index.html` directly over `file://` will be blocked by browser security):

```bash
# Option A: Python (built-in)
python -m http.server 8080

# Option B: Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

---

## 4. Free Deployment

### Option A: Cloudflare Pages (Recommended)
1. Push this folder to a GitHub repository.
2. Log in to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Select the repository.
4. Build settings:
   - **Framework preset:** `None`
   - **Build command:** *(leave blank)*
   - **Build output directory:** `/` *(or `.`)*
5. Click **Save and Deploy**. You will receive a free `*.pages.dev` HTTPS URL and can attach a custom domain anytime.

### Option B: GitHub Pages
1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose branch `main` and folder `/ (root)`, then click **Save**.
5. Your site will be live at `https://<username>.github.io/<repo-name>/`.
