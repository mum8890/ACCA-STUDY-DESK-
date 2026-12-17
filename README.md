# ACCA Study Desk

1. Install Node.js LTS from nodejs.org.
2. Open this folder in a terminal.
3. `npm install`
4. `npm start` to run.
5. `npm run build` creates the Windows installer in `dist`.

Do not upload lecture files or passwords to GitHub.

## Turn on the update popup
Put your repository in `update-settings.json` (next to the .exe, and in the source), e.g. `{"repo":"yourname/acca-study-desk"}`. The repository must be public.

## Release an update
1. Change the code, then raise `version` in package.json (e.g. 1.1.0).
2. `npm run build`.
3. On GitHub create a Release with the tag `v1.1.0` and attach the Setup file.
Do not rename the app, so saved progress stays.
