const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { describe, it } = require('mocha');

const hljs = require('highlight.js/lib/core').newInstance();
hljs.debugMode();
hljs.registerLanguage('abap', require('..'));

const highlight = (source) => hljs.highlight(source, { language: 'abap' }).value;

describe('ABAP highlighting', function () {
  it('highlights declarations and literals in the existing sample program', function () {
    const source = readFileSync(join(__dirname, 'detect', 'sample.abap'), 'utf8');
    const markup = highlight(source);
    for (const expected of [
      '<span class="hljs-keyword">REPORT</span>  z_highlight_js.',
      '<span class="hljs-keyword">TYPE</span> sflight',
      '<span class="hljs-number">0</span>,',
      '<span class="hljs-string">&#x27;END OF TEST&#x27;</span>',
    ]) {
      assert.ok(markup.includes(expected), `Missing markup: ${expected}`);
    }
  });

  it('ends both comment forms at the next line and keeps a quote inside a string', function () {
    assert.equal(
      highlight("* WRITE 0\nWRITE 'A \" B < C'. \" WRITE 0\nWRITE 12."),
      '<span class="hljs-comment">* WRITE 0\n</span>' +
        '<span class="hljs-keyword">WRITE</span> ' +
        '<span class="hljs-string">&#x27;A &quot; B &lt; C&#x27;</span>. ' +
        '<span class="hljs-comment">&quot; WRITE 0\n</span>' +
        '<span class="hljs-keyword">WRITE</span> <span class="hljs-number">12</span>.'
    );
  });

  it('recognizes case-insensitive keywords, literals, and control flow', function () {
    assert.equal(
      highlight('if ABAP_TRUE.\n  wRiTe abap_false.\nendif.'),
      '<span class="hljs-built_in">if</span> <span class="hljs-literal">ABAP_TRUE</span>.\n' +
        '  <span class="hljs-keyword">wRiTe</span> <span class="hljs-literal">abap_false</span>.\n' +
        '<span class="hljs-built_in">endif</span>.'
    );
  });
});
