(() => {
  'use strict';

  const labels = window.UplinkCssStudioNativeFormat;
  const controlSelector = '#bricks-panel-element [data-controlkey="_cssCustom"] .code-editor-wrapper.is-css-mode';
  const browserProperties = (window.UplinkCssStudioCatalog?.properties || []).filter(property => property.engines);

  function browserPropertyHints(editor) {
    const cursor = editor.getCursor();
    const token = editor.getTokenAt(cursor);
    if (!token.type?.split(' ').includes('property') || !/^[a-z-][\w-]+$/i.test(token.string)) return null;

    const prefix = token.string.toLowerCase();
    const names = browserProperties.filter(({ name }) => name.startsWith(prefix)).map(({ name }) => name);
    if (prefix.startsWith('text-de') && 'text-decoration-offset'.startsWith(prefix)) {
      names.unshift('text-underline-offset');
    }
    if (!names.length) return null;

    return {
      from: { line: cursor.line, ch: token.start },
      to: { line: cursor.line, ch: token.end },
      list: names.map(name => ({
        text: name,
        displayText: name,
        className: 'cm-css-hint-property',
        hint(cm, data) {
          const tail = cm.getLine(data.to.line).slice(data.to.ch);
          const hasColon = /^\s*:/.test(tail);
          const suffix = hasColon ? '' : /^\s*;/.test(tail) ? ': ' : ': ;';
          cm.replaceRange(name + suffix, data.from, data.to, 'complete');
          if (!hasColon) cm.setCursor(data.from.line, data.from.ch + name.length + 2);
        }
      }))
    };
  }

  function extendNativeHints(editor) {
    const options = editor.getOption('hintOptions');
    const nativeHint = options?.hint;
    if (!nativeHint?.async) return;

    function hint(cm, done, hintOptions) {
      const fallback = browserPropertyHints(cm);
      if (!fallback) return nativeHint(cm, done, hintOptions);
      const cursor = cm.getCursor();
      const prefix = cm.getRange(fallback.from, fallback.to);
      return nativeHint(cm, (result) => {
        if (result?.list.length) {
          const existing = new Set(result.list.map(item => item.displayText || item.text || item));
          result.list = result.list.concat(fallback.list.filter(item => !existing.has(item.text)));
          done(result);
          return;
        }

        // Bricks closes empty sessions after calling done. Reopen with the catalog
        // only if the cursor and editor still belong to the same request.
        done(result);
        queueMicrotask(() => {
          const current = cm.getCursor();
          if (cm.hasFocus() && !cm.state.completionActive && current.line === cursor.line && current.ch === cursor.ch
            && cm.getRange(fallback.from, fallback.to) === prefix) {
            cm.showHint({ hint: browserPropertyHints, completeSingle: false });
          }
        });
      }, hintOptions);
    }
    hint.async = true;
    editor.setOption('hintOptions', { ...options, hint });
  }

  function formatCss(source) {
    const lines = [];
    const delimiters = [];
    const closing = { '(': ')', '[': ']', '{': '}' };
    const leadingSpace = /^[\t\n\f\r ]+/;
    const trailingSpace = /[\t\n\f\r ]+$/;
    const declaration = /^([-_a-zA-Z][\w-]*):[\t\n\f\r ]*(?=[^\t\n\f\r ])/;
    const customProperty = /^--[\w-]+[\t\n\f\r ]*:/;
    const tokens = /\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\\(?:[\da-fA-F]{1,6}(?:\r\n|[\t\n\f\r ])?|[\s\S])|[\s\S]/g;
    let depth = 0;
    let statement = '';

    function flush(suffix = '') {
      let text = statement.replace(leadingSpace, '');
      const isCustomProperty = customProperty.test(text);
      if (!isCustomProperty) {
        const trailing = text.match(trailingSpace);
        if (trailing && !text.includes('\\')) {
          text = text.slice(0, trailing.index);
        } else if (trailing) {
          // An escape can consume whitespace. Only strip standalone whitespace tokens.
          let end = 0;
          for (const match of text.matchAll(tokens)) {
            if (!trailingSpace.test(match[0]) || match[0].length > 1) end = match.index + match[0].length;
          }
          text = text.slice(0, end);
        }
      }
      const formatted = suffix === ' {' || isCustomProperty ? text : text.replace(declaration, '$1: ');
      if (formatted || suffix) lines.push('  '.repeat(depth) + formatted + suffix);
      statement = '';
    }

    for (const match of source.matchAll(tokens)) {
      const token = match[0];
      if (token === '"' || token === "'" || token === '\\' || (token === '/' && source[match.index + 1] === '*')) return null;

      if (delimiters.length) {
        if (closing[token]) delimiters.push(closing[token]);
        else if (token === delimiters.at(-1)) delimiters.pop();
        statement += token;
      } else if (token === '(' || token === '[' || (token === '{' && customProperty.test(statement.replace(leadingSpace, '')))) {
        delimiters.push(closing[token]);
        statement += token;
      } else if (token === '{') {
        flush(' {');
        depth += 1;
      } else if (token === '}') {
        if (!depth) return null;
        flush();
        depth -= 1;
        lines.push('  '.repeat(depth) + '}');
      } else if (token === ';') {
        flush(';');
      } else if (token.startsWith('/*') && !statement.replace(leadingSpace, '')) {
        lines.push('  '.repeat(depth) + token);
        statement = '';
      } else {
        statement += token;
      }
    }

    if (depth || delimiters.length) return null;
    flush();
    return lines.length ? lines.join('\n') + '\n' : '';
  }

  function mountButton() {
    document.querySelectorAll(controlSelector).forEach((wrapper) => {
      const editorNode = wrapper.querySelector(':scope > .CodeMirror');
      const editor = editorNode?.CodeMirror;
      editor?.state.completionActive?.widget?.hints?.classList.add('uplink-css-studio-native-hints');
      if (!editor || editorNode.previousElementSibling?.matches('.uplink-css-studio-native-toolbar')) return;
      wrapper.querySelector(':scope > .uplink-css-studio-native-toolbar')?.remove();
      extendNativeHints(editor);
      if (Object.hasOwn(editor.constructor.defaults, 'matchBrackets')) editor.setOption('matchBrackets', true);

      const toolbar = document.createElement('div');
      toolbar.className = 'uplink-css-studio-native-toolbar';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'uplink-css-studio-native-format';
      button.textContent = labels.label;
      button.disabled = Boolean(editor.getOption('readOnly'));
      editor.on('optionChange', (_, option) => {
        if (option === 'readOnly') button.disabled = Boolean(editor.getOption(option));
      });

      const status = document.createElement('span');
      status.className = 'uplink-css-studio-native-format-status';
      status.setAttribute('role', 'status');
      button.addEventListener('click', () => {
        if (editor.getOption('readOnly') || editor.getWrapperElement().closest('.code-editor-wrapper') !== wrapper) return;

        const source = editor.getValue();
        const formatted = formatCss(source);
        status.textContent = formatted === null ? labels.incomplete : formatted === source ? labels.unchanged : labels.formatted;
        if (formatted === null || formatted === source) return;

        const cursor = editor.getCursor();
        editor.operation(() => {
          const lastLine = editor.lastLine();
          editor.replaceRange(formatted, { line: editor.firstLine(), ch: 0 }, { line: lastLine, ch: editor.getLine(lastLine).length }, 'uplink-format');
          editor.setCursor(cursor);
        });
        editor.focus();
      });
      toolbar.append(button, status);
      editorNode.before(toolbar);
    });
  }

  let mountRequest = 0;
  const observer = new MutationObserver((records) => {
    if (mountRequest || !records.some((record) => {
      const target = record.target;
      return target.nodeType === Node.ELEMENT_NODE && !target.closest('.CodeMirror, .uplink-css-studio-native-format-status')
        && (target.closest('#bricks-panel-element') || [...record.addedNodes].some((node) =>
          node.nodeType === Node.ELEMENT_NODE && (node.matches('#bricks-panel-element, .CodeMirror-hints') || node.querySelector('#bricks-panel-element'))));
    })) return;

    mountRequest = requestAnimationFrame(() => {
      mountRequest = 0;
      mountButton();
    });
  });

  mountButton();
  observer.observe(document.body, { childList: true, subtree: true });
})();
