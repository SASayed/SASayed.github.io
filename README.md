# sasayed.github.io

Personal website of Sayed Ahmed Sayed. All content lives in the `data/` folder; the pages read it with JavaScript, so you never need to edit the HTML to update the site.

| File | What it holds |
|---|---|
| `data/profile.json` | Name, headline, intro, About text, contact links |
| `data/experience.json` | Jobs, newest first |
| `data/projects.json` | Projects, **newest first**. The first 5 appear as Featured on the home page |
| `data/publications.json` | Publications (sorted by year automatically; the 3 newest appear on the home page) |
| `data/research-areas.json` | Research topics (the `id` links publications to a topic) |
| `data/skills.json` | Skill groups |
| `data/education.json` | Degrees and certifications |

## Common updates

**New headline:** change `headline` in `data/profile.json`.

**New project:** add a block at the top of `data/projects.json`:

```json
{
  "title": "Project name",
  "category": "professional",
  "context": "Client project · Saudi Arabia",
  "description": "One or two plain sentences on what was built and your part in it.",
  "tags": ["Django", "PostGIS"],
  "image": "assets/img/project-name.jpg",
  "icon": "fa-solid fa-map",
  "links": [{ "label": "Code", "url": "https://github.com/..." }]
}
```

`category` is one of: `professional`, `research`, `webgis`, `dashboards`, `mobile`. Leave `image` empty (`""`) to show the `icon` on a colored cover instead. Icons come from https://fontawesome.com/search?ic=free.

**New publication:** add a block to `data/publications.json` with `year`, `title`, `authors`, `venue`, `type`, `topic` (one of the ids in `research-areas.json`), and `url`.

**New CV:** replace `assets/Sayed_Ahmed_Sayed_CV.pdf` with the new file (same name).

Changes go live on GitHub Pages about a minute after you commit.

## Testing locally

Browsers block reading JSON from `file://`, so open the site through a local server:

```bash
python -m http.server 8000
# then open http://localhost:8000
```
