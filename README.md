# Portfolio · Vũ Quốc Hùng

**Live:** https://hungvulkan.github.io/engineering_portfolio/

Personal portfolio of a 3rd-year Electronics and Communication Engineering student at VNU-HCMUS. Focus: physical design (RTL to layout, STA). Looking for a physical design internship.

| Page | Link |
|---|---|
| General | [Open](https://hungvulkan.github.io/engineering_portfolio/) |
| Certificates | [Open](https://hungvulkan.github.io/engineering_portfolio/certificates.html) |
| Projects | [Open](https://hungvulkan.github.io/engineering_portfolio/projects.html) |
| Blog | [Open](https://hungvulkan.github.io/engineering_portfolio/blog.html) |
| Notes (Knowledge Hub) | [Open](https://hungvulkan.github.io/engineering_portfolio/hub/) |

## Tech

Plain HTML, CSS and JavaScript. No build step. Certificates, projects and blog posts are loaded from JSON files and sorted newest first.

The Notes hub reads Markdown and source files directly from [rtl-pd-learning](https://github.com/HungVulkan/rtl-pd-learning), so pushing to that repo updates the hub.

## Structure

```
index.html            General page
certificates.html     All certificates
projects.html         All projects
blog.html             All blog posts
post.html             One blog post (post.html?p=<id>)
hub/                  Notes hub: index.html, hub.css, hub.js
assets/               style.css, app.js
data/                 certificates.json, projects.json, blog.json, categories.json
certs/, projects/, blog/   Optional images
```

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Contact

[GitHub](https://github.com/HungVulkan) · [LinkedIn](https://www.linkedin.com/in/quochungvu2309/) · [Facebook](https://www.facebook.com/vqhhcmus) · vqhung2309@outlook.com
