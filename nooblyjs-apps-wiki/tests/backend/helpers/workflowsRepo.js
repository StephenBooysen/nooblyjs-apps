'use strict';

/**
 * The nooblyjs-app-wiki-workflows repository holds the workflow steps these suites test (document conversion, the
 * business solution and the folder expert). It sits beside nooblyjs-apps. When it is not checked out there, the
 * suites that need it are skipped, with the reason printed, instead of failing to load.
 */

const fs = require('node:fs');
const path = require('node:path');

const WORKFLOWS_ROOT = path.resolve(__dirname, '../../../../nooblyjs-app-wiki-workflows');
// A real checkout has the steps the suites load, not just a folder with that name.
const haveWorkflows = fs.existsSync(path.join(WORKFLOWS_ROOT, 'document-processing/steps/convert-document.js'));

const describeWithWorkflows = haveWorkflows ? describe : describe.skip;

if (!haveWorkflows) {
  // eslint-disable-next-line no-console
  console.warn(`Skipping suites that need nooblyjs-app-wiki-workflows: no checkout at ${WORKFLOWS_ROOT}`);
}

module.exports = { WORKFLOWS_ROOT, haveWorkflows, describeWithWorkflows };
