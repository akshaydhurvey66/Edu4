(function attachAutosize(global) {
  var utils = global.ComposerUtils;

  function createAutosizeController(textarea, composer, options) {
    var minHeight = options.minHeight;
    var maxRows = options.maxRows;

    function refresh() {
      var lineHeight = utils.readLineHeight(textarea);
      var maxHeight = Math.round(lineHeight * maxRows);
      var scrollTop = textarea.scrollTop;

      textarea.style.height = "auto";

      var nextHeight = utils.clamp(textarea.scrollHeight, minHeight, maxHeight);
      var shouldScroll = textarea.scrollHeight > maxHeight + 1;

      textarea.style.height = nextHeight + "px";
      textarea.style.maxHeight = maxHeight + "px";
      composer.style.setProperty("--mc-editor-max-height", maxHeight + "px");
      composer.classList.toggle("mc-composer--scrollable", shouldScroll);

      if (!shouldScroll) {
        textarea.scrollTop = 0;
      } else {
        textarea.scrollTop = scrollTop;
      }
    }

    return {
      refresh: refresh
    };
  }

  global.ComposerAutosize = {
    createAutosizeController: createAutosizeController
  };
})(window);
