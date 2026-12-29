# Security policy

## Report a vulnerability

Use [GitHub's private reporting form](https://github.com/yamato-snow/width-witness/security/advisories/new).
Keep security reports out of public issues and pull requests.

Include the commit, OS, Node.js and Playwright versions, expected behavior,
observed impact and a minimal reproduction using synthetic data. Remove
credentials, private file paths and personal information from logs and images.

## Scope

Security fixes target the latest code on `main`. Use only trusted, static
HTML and local assets. Page scripts and networking are disabled during scans.
This does not make the browser a safe environment for untrusted files.
Review generated tests before running them and inspect reports and screenshots
before sharing them. They can contain private page content.
