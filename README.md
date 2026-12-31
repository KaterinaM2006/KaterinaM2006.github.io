# katerinamartinou.com

Personal academic website of Katerina Martinou. Static site built with Astro and TypeScript.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
npm install      # first time only
npm run dev      # opens a live preview at http://localhost:4321
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Live preview that updates as you edit |
| `npm run build` | Checks the content and builds the site into `dist/` |
| `npm run preview` | Shows the built site |
| `npm run links` | Checks every link in the built site (run `build` first) |

LinkedIn and Google Scholar block automatic checks, so `links` lists them to open by hand.

## Update the content

| To change | Edit |
| --- | --- |
| Name, affiliation, contact links, photos, CV | `src/data/profile.ts` |
| About me | `src/data/about.yaml` |
| Research experience | `src/data/experience.yaml` |
| News | `src/data/news.yaml` |
| Honours | `src/data/honours.yaml` |
| Academics who are linked by name | `src/data/people.ts` |
| Papers | one file each in `src/content/research/` |
| Notes | one file each in `src/content/notes/` |

If a required field is missing or a link is malformed, `npm run build` says which file and field.

### When the PhD place is confirmed

In `src/data/profile.ts`, change `phdConfirmed: false` to `true`. The introduction, About, Research experience and News switch from "prospective" to "incoming" together. Then update the CV file.

### Add a paper

Copy `src/content/research/_template.md`, rename it without the underscore, and fill it in. Put its figure in `src/assets/research/`. Add only links that are public. A link labelled `Project page` also makes the paper’s title clickable.

### Add a photo

Put the file in `src/assets/photos/` and list it under `photos` in `profile.ts`, with a description. A photo named `neurips.jpg` is already listed and will appear as soon as the file is there. With two or more photos, visitors get "Previous photo" and "Next photo" buttons.

### The portrait made of neural networks

The main photo is redrawn in the visitor's browser as 6,400 small neural networks. Hovering, tapping or pressing Enter zooms in. Replace `src/assets/photos/portrait.png` and the new photo is used automatically (a square photo works best). For the plain photo, set `mosaic: false` in `profile.ts`. The networks are in `src/lib/networks.ts`, and the number of tiles and the zoom are at the top of `src/lib/mosaic.ts`.

### Add Google Scholar

Replace `scholar: null` in `profile.ts` with your profile address in quotes.

### Update the CV

Replace `public/cv/Katerina_Martinou_CV.pdf`, keeping the name. **Use the version without your phone number.** Everything in this repository is visible to anyone once it is public, including older versions of files.

### Start the Notes page

Copy `src/content/notes/_template.md`, rename it without the underscore, and set `draft: false`. The page and its navigation link appear with the first published note.

### Link preview image

`public/og-image.png` (1200 × 630) is what people see when the site is shared. Replace it if your name or course changes.

## Publish

### GitHub Pages

1. In the repository's **Settings > General**, make the repository public. (Pages works from a private repository only on a paid GitHub plan or GitHub Pro.)
2. In **Settings > Pages**, set **Source** to **GitHub Actions**.
3. In the **Actions** tab, open **Deploy website** and choose **Run workflow**.

The site is at <https://katerinamartinou.com>. Every push to `main` publishes automatically.

### The domain

`katerinamartinou.com` is registered with Porkbun and renews yearly. **If it lapses, the site goes offline**, so keep auto-renew on. The address is set in **Settings > Pages > Custom domain** here, and Porkbun's DNS points it to GitHub Pages. The old `katerinam2006.github.io` address redirects to it, which keeps the QR code on the NeurIPS poster working.

### Vercel

Import the repository at vercel.com. It detects Astro without any settings. Then change `site` in `astro.config.mjs` and the address in `public/robots.txt` to the new one.
