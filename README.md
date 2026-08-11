# QBridge — GitHub Pages Edition

A dependency-free quantum-AI-style web interface that runs entirely in the browser.

## What works with zero server

The site includes:

- natural-language intent parsing;
- Bell-state simulation;
- superposition simulation;
- a Grover demonstration;
- QASM generation;
- job metadata;
- result visualization;
- responsive UI.

No Python, Node, Docker, AWS, GPU or terminal is required for the published site.

GitHub Pages publishes static HTML/CSS/JavaScript directly from a repository. See the official GitHub Pages documentation:
https://docs.github.com/en/pages

## Publish without terminal

1. Create a public GitHub repository, e.g. `qbridge`.
2. Upload all files from this folder using **Add file → Upload files**.
3. Commit the files.
4. Open **Settings → Pages**.
5. Under the publishing source, choose **Deploy from a branch**.
6. Select `main` and `/ (root)`.
7. Save.
8. GitHub will publish the site at the repository Pages URL.

## What "AI" means here

The first version deliberately uses a lightweight browser-side intent parser. This makes it genuinely free and compatible with GitHub Pages.

It is an AI-style interface, not a large language model.

If you later want an actual LLM, the safest architecture is:

Browser → your serverless/backend proxy → LLM provider

Do not put private LLM API keys in `app.js`.

## OQTOPUS

The optional OQTOPUS connector expects an actually deployed OQTOPUS User API.

The official OQTOPUS documentation describes a User API with `/task`, including fields such as `code`, `name`, `device`, and `n_shots`:
https://oqtopus-cloud.readthedocs.io/latest/developer_guidelines/openapi/

The repository you may know:
https://github.com/oqtopus-team/oqtopus-cloud

is the OQTOPUS Cloud source code. It is not itself a public OQTOPUS server.

Therefore the GitHub Pages version cannot be "pre-connected" to a universal OQTOPUS cloud URL that does not exist.

## Optional remote configuration

Copy:

`config.example.js` → `config.js`

Then configure the actual OQTOPUS deployment.

Important: GitHub Pages is public. Any token in `config.js` is visible to visitors. For a real service, put authentication behind a backend/proxy instead.

## Local development

You can simply double-click `index.html` in many browsers, but some browser security policies can affect optional remote API calls.

For the local quantum simulator, no server is required.

## Limitations

The local engine is an educational/demo simulator implemented in JavaScript. It is not a replacement for a real QPU or a full quantum simulator.

The Grover demonstration intentionally illustrates the workflow rather than claiming physical quantum advantage.

## License

MIT
