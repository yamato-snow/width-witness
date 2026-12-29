# Contributing to Width Witness

For security concerns, follow the [private reporting instructions](SECURITY.md).
For bugs, include a small static HTML example with invented content. For
feature ideas, describe the page and the result you would expect.

## Run the tests

Use Node.js 20 or newer and npm. CI runs on Node.js 24 and Ubuntu.

```sh
npm ci --ignore-scripts
npx playwright install --only-shell chromium
npm test
```

On Linux, add `--with-deps` to the browser install command if you need the
system libraries. The tests check the CLI, the sample pages and the generated
Playwright spec. The broken example intentionally fails at 400px and 415px.
The test suite checks for those failures and should pass overall.

## Submit a change

1. Fork the repository if you need write access. Create a branch from `main`.
2. Keep the change focused. For a bug fix, include a regression test with
   a synthetic fixture. Update both READMEs if usage changes.
3. Run `npm test` and check your diff. Exclude generated reports, test output,
   local paths, private screenshots and credentials.
4. Open a pull request against `main`. Explain how to reproduce the result.
   Wait for **Width Witness tests** to pass before merging.
