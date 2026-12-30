# Portfolio of Md. Atikur Rahman Shafi

**Live site: [atikur-shafi.vercel.app](https://atikur-shafi.vercel.app)**

[![First screen of the portfolio, with a photo of Shafi, a short introduction and links to the work and games](img/preview.webp)](https://atikur-shafi.vercel.app)

I study computer science and engineering at North South University in Dhaka, and I am open to internships and junior roles. This site shows my projects, research, games and work with the NSU ACM Student Chapter.

## What is on it

- **UniLens**, my senior design team project, with its animated story
- **A quick tour** on a 3D laptop, a 3D skills keyboard and a small city of my GitHub repos
- **Risk scoring research**, with sliders to try the score formula from the paper
- **Five live projects**, linked with their code
- **My resume**, to read or download
- **Ten app demos** that open on the page, each with its own SQLite database running in the browser
- **[NSU LIFE](https://atikur-shafi.vercel.app/nsu-life/)**, a 3D game about a whole university life, with its trailer, in its own folder
- **Ghorer Math**, a 3D cricket game played with a webcam and a stick, or with touch, mouse or keyboard
- **Three quick games:** Snake, a code typing test and a memory match

## Built with

Plain HTML, CSS and JavaScript, with no framework and no build step. The demos use [sql.js](https://github.com/sql-js/sql.js). The 3D scenes and the cricket game use [Three.js](https://threejs.org). The game also uses [MediaPipe](https://github.com/google-ai-edge/mediapipe). Vercel hosts the site, with a copy on [GitHub Pages](https://atikurnsu.github.io).

## Run it locally

```sh
git clone https://github.com/atikurNSU/atikurNSU.github.io.git
cd atikurNSU.github.io
python3 -m http.server 8000
```

Then open http://localhost:8000. Any static file server works. Opening `index.html` directly as a file does not, because browsers block the database and camera files.

## Folders

| Path | What it holds |
| --- | --- |
| `index.html`, `style.css`, `upgrade.css`, `script.js` | The main page |
| `js/content.js` | Skills, links, tour text and contact settings |
| `js/` | The 3D scenes, menu, resume viewer and contact form |
| `resume/` | The resume as a PDF and a picture |
| `demos/` | The ten app demos |
| `nsu-life/` | [NSU LIFE](https://atikur-shafi.vercel.app/nsu-life/), my 3D campus life game, and its [trailer](https://atikur-shafi.vercel.app/nsu-life/trailer.html) |
| `cricket/` | The cricket game, also in [its own repo](https://github.com/atikurNSU/ghorer-math-cricket) |
| `img/`, `video/` | Pictures and the UniLens story |

To change skills or links, edit `js/content.js`. Project cards are in `script.js`. A push to `main` updates the live site.

## Rights

This repo has no open license, because it holds personal photos, my story and pictures that belong to others. The NSU ACM event photos are credited on the page. The code of the demos and the cricket game is under the MIT License in their own repos. The bundled libraries keep their own licenses: [cricket](cricket/vendor/LICENSES.txt), [sql.js](demos/sql-wasm.LICENSE.txt).

## Contact

[atikur.shafi@northsouth.edu](mailto:atikur.shafi@northsouth.edu) · [LinkedIn](https://www.linkedin.com/in/md-atikur-rahman-shafi-0b7aaa256/) · [GitHub](https://github.com/atikurNSU)
