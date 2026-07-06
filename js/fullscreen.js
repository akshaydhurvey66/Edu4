(function attachFullscreenModule(global) {
  function createFullscreenController(composer, textarea, button, hooks) {
    var callbacks = hooks || {};
    var isFullscreen = false;

    function snapshotSelection() {
      return {
        start: textarea.selectionStart,
        end: textarea.selectionEnd,
        direction: textarea.selectionDirection || "none",
        scrollTop: textarea.scrollTop
      };
    }

    function restoreSelection(state) {
      if (!state) {
        return;
      }

      textarea.focus({ preventScroll: true });
      textarea.setSelectionRange(state.start, state.end, state.direction);
      textarea.scrollTop = state.scrollTop;
    }

    function updateButton() {
      button.setAttribute("aria-pressed", String(isFullscreen));
      button.setAttribute("aria-label", isFullscreen ? "Exit fullscreen" : "Enter fullscreen");
      button.innerHTML = isFullscreen ? createExitIcon() : createEnterIcon();
    }

    function toggle(forceState) {
      var nextState = typeof forceState === "boolean" ? forceState : !isFullscreen;
      var selectionState = snapshotSelection();

      if (nextState === isFullscreen) {
        return isFullscreen;
      }

      isFullscreen = nextState;
      composer.classList.toggle("mc-composer--fullscreen", isFullscreen);
      document.body.classList.toggle("mc-body-lock", isFullscreen);
      updateButton();

      if (typeof callbacks.onToggle === "function") {
        callbacks.onToggle(isFullscreen);
      }

      requestAnimationFrame(function afterToggle() {
        restoreSelection(selectionState);
      });

      return isFullscreen;
    }

    updateButton();

    return {
      isFullscreen: function isFullscreenMode() {
        return isFullscreen;
      },
      toggle: toggle
    };
  }

  function createEnterIcon() {
    return [
      '<svg viewBox="0 0 24 24" aria-hidden="true">',
      '<path d="M9 4H4v5"/>',
      '<path d="M4 4l6 6"/>',
      '<path d="M15 20h5v-5"/>',
      '<path d="M20 20l-6-6"/>',
      "</svg>"
    ].join("");
  }

  function createExitIcon() {
    return [
      '<svg viewBox="0 0 24 24" aria-hidden="true">',
      '<path d="M10 10H4V4"/>',
      '<path d="M4 10l7-7"/>',
      '<path d="M14 14h6v6"/>',
      '<path d="M20 14l-7 7"/>',
      "</svg>"
    ].join("");
  }

  global.ComposerFullscreen = {
    createEnterIcon: createEnterIcon,
    createExitIcon: createExitIcon,
    createFullscreenController: createFullscreenController
  };
})(window);
