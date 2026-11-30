# The Professionals: pendulum site

Self-contained site. Double-click `index.html`, or deploy this folder as it is (Vercel, Netlify, any static host). No build step and no external requests.

## Edit
| What | Where |
|---|---|
| Email, social links, hero questions and replies, contact tags, projects | `assets/js/content.js` |
| Process and about text | `index.html` |
| Colours and type | top of `assets/css/style.css` |

Social links stay hidden until a URL is added. Project previews are `assets/work/<img>.webp`; set `tall: 1` for two-screen images that scroll on hover.

## How it is built
- `bob.js`: the TP monogram as a 3D medal (geometry from `logo.js`). Falls back to a flat medal without WebGL.
- `pendulum.js`: the hero swing (drag, throw, tap to spin).
- `cradle.js`: the five-step Newton's cradle.
- `contact.js`: the hanging tags and the letter that writes itself.
- `main.js`: page wiring and work rail.

Visitors with reduced motion get a still pendulum.
Three.js r147 (MIT) and Inter (OFL) are bundled locally.
The five pictures in the process balls (`assets/process/`) are original 3D renders made for this site.
