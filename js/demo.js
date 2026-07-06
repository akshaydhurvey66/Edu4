(function mountDemoComposer(global) {
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }

    callback();
  }

  ready(function onReady() {
    var publishLog = document.getElementById("publish-log");

    global.demoComposer = global.initializeComposer({
      target: "#composer-mount",
      placeholder: "Ask",
      maxRows: 8,
      onPublish: function handlePublish(payload) {
        if (!publishLog) {
          return;
        }

        publishLog.textContent = JSON.stringify({
          text: payload.text,
          attachments: payload.attachments.map(function mapFile(file) {
            return {
              name: file.name,
              type: file.type || "application/octet-stream",
              size: file.size
            };
          }),
          isFullscreen: payload.isFullscreen
        }, null, 2);
      }
    });
  });
})(window);
