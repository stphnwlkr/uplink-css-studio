(() => {
  'use strict';

  const storeKey = 'uplink-css-studio:prefs';
  const defaults = { structureMenuShortcuts: true, structureMenuFlyouts: false };
  const state = { proxy: null, structureMenuElementId: '', structureFlyouts: null, loopMenuBusy: false };

  function readStoredPreferences() {
    try {
      return JSON.parse(localStorage.getItem(storeKey)) || {};
    } catch {
      return {};
    }
  }

  function getPreference(name) {
    const preferences = readStoredPreferences();
    const value = preferences[name];
    if (name === 'structureMenuShortcuts' && typeof value !== 'boolean' && typeof preferences.structureQueryLoop === 'boolean') {
      return preferences.structureQueryLoop;
    }
    return typeof value === 'boolean' ? value : defaults[name];
  }

  function setPreference(name, value) {
    localStorage.setItem(storeKey, JSON.stringify({ ...readStoredPreferences(), [name]: value }));
    syncStructureContextMenu();
  }

  function findProxy() {
    if (state.proxy && state.proxy.$_state) return state.proxy;
    const candidates = [
      document.querySelector('.brx-body.main'),
      document.querySelector('.brx-body'),
      document.querySelector('#bricks-builder-app'),
      document.querySelector('[data-v-app]')
    ].filter(Boolean);
    document.querySelectorAll('body > div, [data-v-app], .brx-body').forEach((node) => {
      if (node.__vue_app__ && !candidates.includes(node)) candidates.push(node);
    });
    for (const node of candidates) {
      const app = node.__vue_app__;
      const proxy = app && app._instance && app._instance.proxy;
      if (proxy?.$_state) return (state.proxy = proxy);
      const globals = app && app.config && app.config.globalProperties;
      if (globals?.$_state) return (state.proxy = globals);
    }
    return null;
  }

  function structureMenuTarget() {
    const proxy = findProxy();
    const s = proxy?.$_state;
    const element = s?.activeElement;
    if (!state.structureMenuElementId || !element ||
        element.id !== state.structureMenuElementId || s.isPreviewing ||
        s.contextMenuCopyIds || proxy.$_isBulkEditing?.() ||
        proxy.$_userHasPermission?.(`edit_element_${element.name}`) === false) return null;
    return { proxy, s, element };
  }

  // Use native controls so Bricks owns query rendering, history and persistence.
  function structureQueryLoopTarget(target = structureMenuTarget()) {
    if (!target || target.element.cid || !getPreference('structureMenuShortcuts')) return null;
    const controls = window.bricksData?.elements?.[target.element.name]?.controls;
    if (!controls?.hasLoop) return null;
    return { ...target, controls };
  }

  function syncStructureContextMenu() {
    const menu = document.querySelector('#bricks-builder-context-menu');
    const list = menu?.querySelector(':scope > ul');
    const target = structureMenuTarget();
    const previous = state.structureFlyouts;
    if (!list || !target?.s.showContextMenu) {
      previous?.cleanup();
      state.structureFlyouts = null;
      return;
    }

    const actions = [];
    if (getPreference('structureMenuShortcuts')) {
      for (const [panel, label] of [['interactions', 'Add Interaction'], ['conditions', 'Add Condition']]) {
        const icon = document.querySelector(`#bricks-panel-header li.${panel} .bricks-svg-wrapper`);
        if (icon) actions.push([panel, label, icon]);
      }
    }
    if (structureQueryLoopTarget(target)) {
      if (target.element.settings?.hasLoop) actions.push(['edit', 'Edit query loop'], ['remove', 'Remove query loop']);
      else actions.push(['enable', 'Enable query loop']);
    }

    const stylingLabels = new Set([
      'Extend Classes & Styles', 'Find & Replace Styles', 'Class Converter',
      'Style Overview', 'Component Class Manager'
    ]);
    const flyoutsEnabled = getPreference('structureMenuFlyouts');
    const rows = Array.from(list.children).filter(row => !row.matches('[data-uplink-structure-flyout], [data-uplink-structure-action]'));
    const styling = flyoutsEnabled ? rows.filter(row => row.classList.contains('generate-classes')
      || stylingLabels.has((row.querySelector(':scope > .label') || row).textContent.trim())) : [];
    const structure = flyoutsEnabled ? rows.filter(row => row.matches('.insert, .wrap, .unwrap, .convert')) : [];
    const sources = [...styling, ...structure];
    const signature = JSON.stringify([target.element.id, flyoutsEnabled, actions.map(([action]) => action),
      sources.map(row => [row.className, row.innerHTML])]);
    if (previous?.list === list && previous.signature === signature
      && sources.every((row, index) => row === previous.sources[index])
      && previous.groups.every(group => group.parentNode === list)) return;

    previous?.cleanup();
    const groups = [];
    const firstRow = rows[0];
    const moveLabel = firstRow?.querySelector(':scope > .label')?.textContent.trim();
    const move = window.bricksData?.i18n?.move || 'Move';
    const insertionPoint = moveLabel === move ? firstRow.nextElementSibling : firstRow;
    const addGroup = (id, label, items) => {
      if (!items.length) return;
      const group = structureFlyout(list, id, label, items);
      list.insertBefore(group, insertionPoint || null);
      groups.push(group);
    };
    if (flyoutsEnabled) {
      addGroup('styling', 'Styling', styling.map(copyStructureMenuRow));
      addGroup('structure', 'Structure', structure.map(copyStructureMenuRow));
      addGroup('element', 'Element actions', actions.map(action => structureActionRow(action)));
    } else {
      groups.push(...actions.map(action => structureActionRow(action, true)));
      list.append(...groups);
    }
    sources.forEach(row => row.setAttribute('data-uplink-grouped-row', ''));
    state.structureFlyouts = {
      list, signature, sources, groups,
      cleanup() {
        groups.forEach(group => group.remove());
        sources.forEach(row => row.removeAttribute('data-uplink-grouped-row'));
      }
    };

    const rect = menu.getBoundingClientRect();
    if (rect.bottom > window.innerHeight) menu.style.top = `${Math.max(0, window.innerHeight - rect.height)}px`;
  }

  function copyStructureMenuRow(original) {
    // Keep Vue's original rows in place and invoke their existing controls.
    const row = original.cloneNode(true);
    row.removeAttribute('data-uplink-grouped-row');
    row.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    const originals = [original, ...original.querySelectorAll('*')];
    const counterparts = new Map([row, ...row.querySelectorAll('*')].map((node, index) => [node, originals[index]]));
    row.setAttribute('role', 'menuitem');
    row.tabIndex = -1;
    const controls = row.querySelectorAll('button, .buttons > [data-balloon], .action[data-balloon]');
    controls.forEach(control => {
      control.tabIndex = -1;
      if (!control.matches('button')) control.setAttribute('role', 'button');
      if (!control.hasAttribute('aria-label') && control.dataset.balloon) control.setAttribute('aria-label', control.dataset.balloon);
    });
    row.addEventListener('click', (event) => {
      event.stopPropagation();
      let clicked = event.target;
      if (clicked === row && row.matches('.insert, .wrap, .convert')) {
        clicked = row.querySelector(':scope > .label') || row;
      } else if (clicked.matches('.buttons > [data-balloon]')) {
        // Some Bricks versions bind these variants to the icon inside the span.
        clicked = clicked.querySelector(':scope > i') || clicked;
      }
      const source = counterparts.get(clicked);
      source?.dispatchEvent(new MouseEvent('click', {
        bubbles: true, cancelable: true, ctrlKey: event.ctrlKey, shiftKey: event.shiftKey,
        altKey: event.altKey, metaKey: event.metaKey
      }));
    });
    return row;
  }

  function structureActionRow([action, label, nativeIcon], flat = false) {
    const item = document.createElement('li');
    item.dataset.uplinkStructureAction = action;
    item.tabIndex = flat ? 0 : -1;
    item.setAttribute('role', 'menuitem');
    const text = document.createElement('span');
    text.className = 'label';
    text.style.pointerEvents = 'none';
    text.textContent = label;
    item.append(text);
    if (nativeIcon) {
      const icon = nativeIcon.cloneNode(true);
      icon.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      icon.setAttribute('aria-hidden', 'true');
      icon.style.pointerEvents = 'none';
      item.append(icon);
    } else if (action === 'enable') {
      const loopIcon = document.createElement('span');
      loopIcon.className = 'bricks-svg-wrapper';
      loopIcon.dataset.name = 'loop';
      loopIcon.setAttribute('aria-hidden', 'true');
      loopIcon.style.pointerEvents = 'none';
      loopIcon.innerHTML = '<svg class="bricks-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 9C8.8 7.6 7.5 7 6 7a5 5 0 0 0 0 10c3.8 0 6-5 6-5s2.2-5 6-5a5 5 0 0 1 0 10c-1.5 0-2.8-.6-4-2"/></svg>';
      item.append(loopIcon);
    }
    item.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (nativeIcon) addStructurePanelEntry(action);
      else openStructureQueryLoop(action === 'remove');
    });
    if (flat) item.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      event.stopPropagation();
      item.click();
    });
    return item;
  }

  function structureFlyout(list, id, label, items) {
    const group = document.createElement('li');
    group.dataset.uplinkStructureFlyout = id;
    group.className = 'action keep-open';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'uplink-structure-flyout-trigger';
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', `uplink-structure-flyout-${id}`);
    trigger.textContent = label;
    const popup = document.createElement('ul');
    popup.id = `uplink-structure-flyout-${id}`;
    popup.setAttribute('role', 'menu');
    popup.setAttribute('aria-label', label);
    popup.hidden = true;
    popup.append(...items);
    group.append(trigger, popup);

    let hoverTimer;
    let closeTimer;
    function close() {
      popup.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    }
    function open(focusFirst = false) {
      clearTimeout(hoverTimer);
      clearTimeout(closeTimer);
      for (const other of list.querySelectorAll(':scope > [data-uplink-structure-flyout]')) {
        if (other !== group) {
          other.querySelector('ul').hidden = true;
          other.querySelector('button').setAttribute('aria-expanded', 'false');
        }
      }
      popup.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      const anchor = group.getBoundingClientRect();
      const { width, height } = popup.getBoundingClientRect();
      const gutter = 6;
      const fitsRight = anchor.right + width <= window.innerWidth - gutter;
      const fitsLeft = anchor.left - width >= gutter;
      const left = fitsRight ? anchor.right - 1 : fitsLeft ? anchor.left - width + 1 : anchor.left;
      popup.style.left = `${Math.max(gutter, Math.min(left, window.innerWidth - width - gutter))}px`;
      popup.style.top = `${Math.max(gutter, Math.min(fitsRight || fitsLeft ? anchor.top : anchor.bottom, window.innerHeight - height - gutter))}px`;
      if (focusFirst) items.find(item => !item.classList.contains('disabled'))?.focus();
    }
    group.addEventListener('pointerenter', (event) => {
      clearTimeout(closeTimer);
      if (event.pointerType !== 'touch' && popup.hidden) hoverTimer = setTimeout(open, 140);
    });
    group.addEventListener('pointerleave', () => {
      clearTimeout(hoverTimer);
      closeTimer = setTimeout(() => { if (!group.contains(document.activeElement)) close(); }, 160);
    });
    group.addEventListener('focusout', (event) => { if (!group.contains(event.relatedTarget)) close(); });
    trigger.addEventListener('click', (event) => {
      event.stopPropagation();
      open(event.detail === 0);
    });
    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        event.stopPropagation();
        open(true);
      } else if (event.key === 'Escape' && !popup.hidden) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    });
    popup.addEventListener('keydown', (event) => {
      const rows = items.filter(item => !item.classList.contains('disabled'));
      const row = event.target.closest('li');
      const controls = row ? Array.from(row.querySelectorAll('[tabindex="-1"]'))
        .filter(control => control.getClientRects().length && !control.disabled && !control.classList.contains('disabled')) : [];
      const index = rows.indexOf(row);
      if (event.key === 'Escape' || (event.key === 'ArrowLeft' && event.target === row)) {
        close();
        trigger.focus();
      } else if (event.key === 'ArrowRight' && controls.length) {
        controls[(controls.indexOf(event.target) + 1) % controls.length].focus();
      } else if (event.key === 'ArrowLeft' && row) {
        (controls[controls.indexOf(event.target) - 1] || row).focus();
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        rows[(index + (event.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length]?.focus();
      } else if (event.key === 'Home' || event.key === 'End') {
        rows[event.key === 'Home' ? 0 : rows.length - 1]?.focus();
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.target.click();
      } else return;
      event.preventDefault();
      event.stopPropagation();
    });
    return group;
  }

  async function addStructurePanelEntry(panel) {
    const target = structureMenuTarget();
    if (!target || !getPreference('structureMenuShortcuts')) return;

    const { s, element } = target;
    const panelFlag = panel === 'interactions' ? 'showInteractions' : 'showConditions';
    document.dispatchEvent(new CustomEvent('uplink-structure-panel-entry', { detail: element.id }));
    s.showContextMenu = false;
    await new Promise((resolve) => requestAnimationFrame(resolve));
    if (s.activeElement?.id !== element.id) return;
    const control = document.querySelector(`#bricks-panel-header li.${panel}`);
    if (!control) return;
    if (!s[panelFlag]) control.click();

    // Bricks mounts the panel and its repeater lazily after the header is clicked.
    for (let frame = 0; frame < 60 && s.activeElement?.id === element.id && s[panelFlag]; frame += 1) {
      const panelNode = document.querySelector(`#bricks-panel [data-control="${panel}"]`);
      const add = panelNode?.querySelector('.title-wrapper button.add');
      const ready = panel !== 'interactions' || panelNode?.querySelector('.control-repeater .add-item');
      if (ready && add?.getClientRects().length && !add.disabled) {
        add.click();
        return;
      }
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  }

  async function openStructureQueryLoop(remove = false) {
    const target = structureQueryLoopTarget();
    if (!target || state.loopMenuBusy) return;
    state.loopMenuBusy = true;
    const { proxy, s, element, controls } = target;
    const stillSelected = () => getPreference('structureMenuShortcuts') && s.activeElement?.id === element.id;
    const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    try {
      s.showContextMenu = false;
      s.showInteractions = false;
      s.showConditions = false;
      s.searchControlKeyword = '';
      s.activePanel = 'element';
      s.activePanelTab = 'content';
      s.activePanelGroup = controls.hasLoop.group || '';
      // Selecting Content and lazy-loading controls can take more than one Vue tick.
      for (let frame = 0; frame < 120 && stillSelected(); frame += 1) {
        const toggle = document.querySelector('#bricks-panel [data-controlkey="hasLoop"] input');
        if (toggle && !toggle.disabled) {
          if (Boolean(element.settings?.hasLoop) === remove) toggle.click();
          break;
        }
        await nextFrame();
      }
      if (remove || !stillSelected() || !element.settings?.hasLoop) return;
      for (let frame = 0; frame < 120 && stillSelected(); frame += 1) {
        const query = document.querySelector('#bricks-panel [data-controlkey="query"]');
        if (query) {
          // Match Structure's native showQueryLoop action. Bricks opens its popup.
          s.activeControlKey = 'query';
          if (proxy.$nextTick) await proxy.$nextTick();
          else await nextFrame();
          s.activeControlKey = null;
          return;
        }
        await nextFrame();
      }
    } finally {
      state.loopMenuBusy = false;
    }
  }

  window.UplinkCssStudioStructureMenu = {
    findProxy, getPreference, setPreference,
    isTarget: (elementId) => state.structureMenuElementId === elementId
  };

  const settings = document.querySelector('#uplink-structure-menu-settings');
  if (settings) {
    const status = settings.querySelector('[role="status"]');
    settings.querySelectorAll('[data-uplink-menu-preference]').forEach((checkbox) => {
      const preference = checkbox.dataset.uplinkMenuPreference;
      checkbox.checked = getPreference(preference);
      checkbox.addEventListener('change', () => {
        setPreference(preference, checkbox.checked);
        status.textContent = checkbox.checked ? status.dataset.enabled : status.dataset.disabled;
      });
    });
    return;
  }

  let stopWatchingMenu = () => {};
  document.addEventListener('contextmenu', (event) => {
    stopWatchingMenu();
    const row = event.target.closest('#bricks-structure li.element');
    state.structureMenuElementId = row?.dataset.id || '';
    const builder = row?.closest('.brx-body.main');
    if (!builder || !state.structureMenuElementId) return;

    if (getPreference('structureMenuFlyouts')) builder.classList.add('uplink-structure-menu-grouping');
    const reveal = () => builder.classList.remove('uplink-structure-menu-grouping');
    const openedAt = performance.now();
    let opened = false;
    const refreshMenu = () => {
      syncStructureContextMenu();
      const list = document.querySelector('#bricks-builder-context-menu > ul');
      if (list && state.structureFlyouts?.list === list) {
        opened = true;
        reveal();
      } else if (opened || performance.now() - openedAt >= 400) {
        stopWatchingMenu();
      }
    };
    const observer = new MutationObserver((records) => {
      if (records.some(({ target, addedNodes }) => target.closest?.('#bricks-builder-context-menu')
        || Array.from(addedNodes).some(node => node.matches?.('#bricks-builder-context-menu')))) refreshMenu();
    });
    observer.observe(builder, { childList: true, subtree: true });
    const frame = requestAnimationFrame(refreshMenu);
    const polling = setInterval(refreshMenu, 80);
    const fallback = setTimeout(reveal, 120);
    stopWatchingMenu = () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearInterval(polling);
      clearTimeout(fallback);
      reveal();
    };
  }, true);
})();
