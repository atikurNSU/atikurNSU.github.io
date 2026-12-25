# Portfolio of Md. Atikur Rahman Shafi

**Live site: [atikurnsu.github.io](https://atikurnsu.github.io)**

[![First screen of the portfolio, with a photo of Shafi, a short introduction and links to the work and games](img/preview.webp)](https://atikurnsu.github.io)

I study computer science and engineering at North South University in Dhaka, and I am looking for a software engineering internship. This site shows my projects, research, games and work with the NSU ACM Student Chapter.

## What is on it

- **UniLens**, my senior design team project, with its animated story
- **Risk scoring research**, with sliders to try the score formula from the paper
- **Ten app demos** that open on the page, each with its own SQLite database running in the browser
- **Ghorer Math**, a 3D cricket game played with a webcam and a stick, or with touch, mouse or keyboard
- **Three quick games:** Snake, a code typing test and a memory match

## Built with

Plain HTML, CSS and JavaScript, with no framework and no build step. The demos use [sql.js](https://github.com/sql-js/sql.js). The cricket game uses [Three.js](https://threejs.org) and [MediaPipe](https://github.com/google-ai-edge/mediapipe). GitHub Pages hosts the site.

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
| `index.html`, `style.css`, `script.js` | The main page |
| `demos/` | The ten app demos |
| `cricket/` | The cricket game, also in [its own repo](https://github.com/atikurNSU/ghorer-math-cricket) |
| `img/`, `video/` | Pictures and the UniLens story |

To change a project card, edit the lists in `script.js`. A push to `main` updates the live site.

## Rights

This repo has no open license, because it holds personal photos, my story and pictures that belong to others. The NSU ACM event photos are credited on the page. The code of the demos and the cricket game is under the MIT License in their own repos. The bundled libraries keep their own licenses: [cricket](cricket/vendor/LICENSES.txt), [sql.js](demos/sql-wasm.LICENSE.txt).

## Contact

[atikur.shafi@northsouth.edu](mailto:atikur.shafi@northsouth.edu) · [LinkedIn](https://www.linkedin.com/in/md-atikur-rahman-shafi-0b7aaa256/) · [GitHub](https://github.com/atikurNSU)
