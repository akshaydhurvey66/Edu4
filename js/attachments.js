(function attachAttachmentModule(global) {
  var utils = global.ComposerUtils;

  function fileExtension(filename) {
    var parts = filename.split(".");
    return parts.length > 1 ? parts.pop().toUpperCase() : "FILE";
  }

  function isImage(file) {
    return typeof file.type === "string" && file.type.indexOf("image/") === 0;
  }

  function createDocumentIcon() {
    return [
      '<svg viewBox="0 0 24 24" aria-hidden="true">',
      '<path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5A1.5 1.5 0 0 1 7.5 3.5"/>',
      '<path d="M14 3.5V8h4"/>',
      '<path d="M9 12h6"/>',
      '<path d="M9 15.5h6"/>',
      "</svg>"
    ].join("");
  }

  function createRemoveIcon() {
    return [
      '<svg viewBox="0 0 20 20" aria-hidden="true">',
      '<path d="M5 5l10 10"/>',
      '<path d="M15 5L5 15"/>',
      "</svg>"
    ].join("");
  }

  function createAttachmentCard(attachment, onRemove) {
    var card = utils.createElement("article", "mc-attachment", {
      "data-attachment-id": attachment.id
    });
    var preview = utils.createElement("div", "mc-attachment__preview");
    var meta = utils.createElement("div", "mc-attachment__meta");
    var name = utils.createElement("div", "mc-attachment__name", {
      text: attachment.file.name
    });
    var remove = utils.createElement("button", "mc-attachment__remove", {
      type: "button",
      ariaLabel: "Remove attachment",
      html: createRemoveIcon()
    });

    if (attachment.previewUrl) {
      preview.appendChild(utils.createElement("img", "mc-attachment__image", {
        src: attachment.previewUrl,
        alt: attachment.file.name
      }));
    } else {
      var docBadge = utils.createElement("div", "mc-attachment__doc", {
        html: createDocumentIcon()
      });
      docBadge.setAttribute("aria-label", fileExtension(attachment.file.name));
      preview.appendChild(docBadge);
    }

    remove.addEventListener("click", function handleRemoveClick() {
      onRemove(attachment.id);
    });

    meta.appendChild(name);
    card.appendChild(preview);
    card.appendChild(meta);
    card.appendChild(remove);

    return card;
  }

  function createAttachmentController(container, callbacks) {
    var state = [];
    var notify = callbacks || {};

    function emitChange() {
      if (typeof notify.onChange === "function") {
        notify.onChange(getFiles());
      }
    }

    function clearUrls(items) {
      items.forEach(function revoke(item) {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
    }

    function render() {
      container.innerHTML = "";
      container.hidden = state.length === 0;

      state.forEach(function appendCard(item) {
        container.appendChild(createAttachmentCard(item, remove));
      });
    }

    function addFiles(fileList) {
      var files = Array.prototype.slice.call(fileList || []);

      if (!files.length) {
        return;
      }

      files.forEach(function pushFile(file) {
        state.push({
          id: utils.uniqueId("attachment"),
          file: file,
          previewUrl: isImage(file) ? URL.createObjectURL(file) : ""
        });
      });

      render();
      emitChange();
    }

    function remove(id) {
      var nextState = [];
      var removed = [];

      state.forEach(function partition(item) {
        if (item.id === id) {
          removed.push(item);
          return;
        }

        nextState.push(item);
      });

      state = nextState;
      clearUrls(removed);
      render();
      emitChange();
    }

    function getFiles() {
      return state.map(function pickFile(item) {
        return item.file;
      });
    }

    function destroy() {
      clearUrls(state);
      state = [];
      render();
    }

    render();

    return {
      addFiles: addFiles,
      destroy: destroy,
      getFiles: getFiles,
      remove: remove,
      render: render
    };
  }

  global.ComposerAttachments = {
    createAttachmentController: createAttachmentController
  };
})(window);
