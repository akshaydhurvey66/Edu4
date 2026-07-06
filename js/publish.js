(function attachPublishModule(global) {
  function createPublisher(root, options) {
    var settings = options || {};

    function publish(payload) {
      var event = new CustomEvent("composer:publish", {
        bubbles: true,
        detail: payload
      });

      root.dispatchEvent(event);

      if (typeof settings.onPublish === "function") {
        settings.onPublish(payload);
      }
    }

    return {
      publish: publish
    };
  }

  global.ComposerPublish = {
    createPublisher: createPublisher
  };
})(window);
