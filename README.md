# rjruet.github.io

My personal portfolio site — an enterprise-style single page built with Jekyll
and hosted on GitHub Pages.

**Live at:** https://rjruet.github.io

## Structure

| Path | Purpose |
|---|---|
| `index.html` | The whole page: sidebar, hero, About, Skills, BirdsEye flagship, Repositories, Links, command palette |
| `assets/css/style.css` | Enterprise theme — solid colours, no gradients, light + dark |
| `assets/js/site.js` | Theme toggle, mobile drawer, scroll spy, repository explorer, Ctrl+K palette |
| `_data/repositories.yml` | Real public repository data rendered into the explorer |
| `assets/img/photo.jpg` | Profile photo (avatar + portrait) |
| `assets/img/favicon.svg` | "RA" monogram favicon |
| `_config.yml` | Site title, description and URL |

## Editing

- **Page text** lives directly in `index.html`.
- **Repository cards** come from `_data/repositories.yml` (currently the 8 real
  public repositories). Private repositories are not listed publicly.
- **Colours** are CSS custom properties at the top of `assets/css/style.css`.
- **Today's stats** shown on the page: 49 owned repositories (8 public, 41
  private), 2 stars; BirdsEye: 405 Java source files, 53 controllers, Java 21 /
  Spring Boot 3.2.5. Update those numbers in `index.html` and the YAML when they
  change.

## Deploying

Push to `main`. GitHub Pages rebuilds the site automatically in about a minute.

```powershell
git add .
git commit -m "Update site"
git push
```
