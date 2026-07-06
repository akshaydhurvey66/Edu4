(function attachComposerUtils(global) {
  var counter = 0;

  function createElement(tagName, className, attributes) {
    var element = document.createElement(tagName);

    if (className) {
      element.className = className;
    }

    if (attributes) {
      Object.keys(attributes).forEach(function applyAttribute(name) {
        var value = attributes[name];

        if (value === undefined || value === null) {
          return;
        }

        if (name === "text") {
          element.textContent = value;
          return;
        }

        if (name === "html") {
          element.innerHTML = value;
          return;
        }

        if (name in element) {
          element[name] = value;
          return;
        }

        element.setAttribute(name, value);
      });
    }

    return element;
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function uniqueId(prefix) {
    counter += 1;
    return (prefix || "mc") + "-" + counter;
  }

  function mergeOptions(defaults, incoming) {
    var next = {};
    var source = incoming || {};

    Object.keys(defaults).forEach(function copyDefault(key) {
      next[key] = defaults[key];
    });

    Object.keys(source).forEach(function copyIncoming(key) {
      next[key] = source[key];
    });

    return next;
  }

  function noop() {}

  function readLineHeight(element) {
    var styles = global.getComputedStyle(element);
    return parseFloat(styles.lineHeight) || 24;
  }

  global.ComposerUtils = {
    clamp: clamp,
    createElement: createElement,
    mergeOptions: mergeOptions,
    noop: noop,
    readLineHeight: readLineHeight,
    uniqueId: uniqueId
  };
})(window);
