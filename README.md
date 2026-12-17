# Topp Herefords website

The site for Topp Herefords and TH Pitz Heifer Development, hosted on HerdYard.

- `site/` is the website: plain HTML, CSS and JavaScript.
- Every change to `site/` on `main` is published to HerdYard automatically. Follow it under **Actions**.
- `__SITE_URL__` in the pages is replaced with the site's real address when it is published. Leave it as it is.

## Access code

The HerdYard access code is stored as a secret named `HERDYARD_CODE` (Settings, Secrets and variables, Actions). Never put it in a file. When it expires, create a new one in HerdYard, update the secret, then use **Actions, Publish to HerdYard, Run workflow**.

## If publishing stops

If someone edits the site in HerdYard, publishing stops so their work isn't lost. Copy the edits into `site/`, or run the workflow by hand with **Replace edits made in HerdYard** turned on. Each run keeps a copy of the previous files for 30 days.
