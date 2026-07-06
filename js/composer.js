(function attachComposerModule(global) {
  var utils = global.ComposerUtils;
  var autosizeModule = global.ComposerAutosize;
  var attachmentModule = global.ComposerAttachments;
  var fullscreenModule = global.ComposerFullscreen;
  var publishModule = global.ComposerPublish;

  var DEFAULTS = {
    target: null,
    placeholder: "Ask",
    maxRows: 8,
    minHeight: 30,
    accept: "image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt",
    multiple: true,
    initialText: "",
    autoFocus: false,
    resetOnPublish: false,
    onPublish: utils.noop
  };

  function initializeComposer(options) {
    var settings = utils.mergeOptions(DEFAULTS, options || {});
    var target = resolveTarget(settings.target);

    if (!target) {
      throw new Error("initializeComposer() requires a valid target element or selector.");
    }

    var nodes = createComposerNodes(settings);
    var composer = nodes.composer;
    var textarea = nodes.textarea;
    var attachButton = nodes.attachButton;
    var fileInput = nodes.fileInput;
    var fullscreenButton = nodes.fullscreenButton;
    var publishButton = nodes.publishButton;
    var attachmentsContainer = nodes.attachmentsContainer;

    target.innerHTML = "";
    target.classList.add("mc-composer-host");
    target.appendChild(composer);

    var autosize = autosizeModule.createAutosizeController(textarea, composer, {
      minHeight: settings.minHeight,
      maxRows: settings.maxRows
    });

    var attachments = attachmentModule.createAttachmentController(attachmentsContainer, {
      onChange: handleAttachmentsChange
    });

    var publisher = publishModule.createPublisher(composer, {
      onPublish: settings.onPublish
    });

    var fullscreen = fullscreenModule.createFullscreenController(
      composer,
      textarea,
      fullscreenButton,
      {
        onToggle: function handleFullscreenToggle() {
          autosize.refresh();
          refreshFullscreenVisibility();
        }
      }
    );

    textarea.value = settings.initialText;
    autosize.refresh();
    refreshFullscreenVisibility();

    if (settings.autoFocus) {
      requestAnimationFrame(function focusEditor() {
        textarea.focus();
      });
    }

    textarea.addEventListener("input", handleInput);
    attachButton.addEventListener("click", openPicker);
    fileInput.addEventListener("change", handleFileInput);
    fullscreenButton.addEventListener("click", function onFullscreenClick() {
      fullscreen.toggle();
    });
    publishButton.addEventListener("click", publishCurrentState);

    function handleInput() {
      autosize.refresh();
      refreshFullscreenVisibility();
    }

    function handleAttachmentsChange() {
      refreshFullscreenVisibility();
      autosize.refresh();
    }

    function handleFileInput(event) {
      attachments.addFiles(event.target.files);
      event.target.value = "";
    }

    function openPicker() {
      fileInput.click();
    }

    function publishCurrentState() {
      var payload = {
        text: textarea.value,
        attachments: attachments.getFiles(),
        isFullscreen: fullscreen.isFullscreen()
      };

      publisher.publish(payload);

      if (settings.resetOnPublish) {
        reset();
      }
    }

    function refreshFullscreenVisibility() {
      var lineHeight = utils.readLineHeight(textarea);
      var hasMeaningfulText = textarea.value.trim().length > 0;
      var shouldShow = (
        fullscreen.isFullscreen() ||
        attachments.getFiles().length > 0 ||
        (hasMeaningfulText && textarea.scrollHeight > lineHeight * 2.45)
      );

      fullscreenButton.hidden = !shouldShow;
      composer.classList.toggle("mc-composer--show-fullscreen", shouldShow);
    }

    function reset() {
      textarea.value = "";
      attachments.destroy();
      autosize.refresh();
      refreshFullscreenVisibility();
    }

    return {
      addFiles: attachments.addFiles,
      destroy: function destroy() {
        fullscreen.toggle(false);
        attachments.destroy();
        target.innerHTML = "";
        target.classList.remove("mc-composer-host");
      },
      enterFullscreen: function enterFullscreen() {
        return fullscreen.toggle(true);
      },
      exitFullscreen: function exitFullscreen() {
        return fullscreen.toggle(false);
      },
      focus: function focus() {
        textarea.focus();
      },
      getAttachments: attachments.getFiles,
      getValue: function getValue() {
        return textarea.value;
      },
      publish: publishCurrentState,
      reset: reset,
      setValue: function setValue(value) {
        textarea.value = value || "";
        autosize.refresh();
        refreshFullscreenVisibility();
      }
    };
  }

  function resolveTarget(target) {
    if (!target) {
      return null;
    }

    if (typeof target === "string") {
      return document.querySelector(target);
    }

    if (target && target.nodeType === 1) {
      return target;
    }

    return null;
  }

  function createComposerNodes(settings) {
    var composer = utils.createElement("section", "mc-composer");
    var surface = utils.createElement("div", "mc-composer__surface");
    var attachmentsContainer = utils.createElement("div", "mc-attachments", {
      hidden: true
    });
    var row = utils.createElement("div", "mc-composer__row");
    var editorWrap = utils.createElement("div", "mc-composer__editor-wrap");
    var textarea = utils.createElement("textarea", "mc-composer__editor", {
      rows: 1,
      placeholder: settings.placeholder,
      spellcheck: true,
      enterKeyHint: "send",
      ariaLabel: "Message composer"
    });
    var actions = utils.createElement("div", "mc-composer__actions");
    var attachButton = utils.createElement("button", "mc-action mc-action--attach", {
      type: "button",
      ariaLabel: "Add attachments",
      html: createPlusIcon()
    });
    var fullscreenButton = utils.createElement("button", "mc-action mc-action--fullscreen", {
      type: "button",
      hidden: true
    });
    var publishButton = utils.createElement("button", "mc-action mc-action--publish", {
      type: "button",
      ariaLabel: "Publish",
      html: createSendIcon()
    });
    var fileInput = utils.createElement("input", "mc-composer__file-input", {
      type: "file",
      hidden: true,
      multiple: settings.multiple,
      accept: settings.accept
    });

    editorWrap.appendChild(textarea);
    actions.appendChild(fullscreenButton);
    actions.appendChild(publishButton);
    row.appendChild(attachButton);
    row.appendChild(editorWrap);
    row.appendChild(actions);
    surface.appendChild(fileInput);
    surface.appendChild(attachmentsContainer);
    surface.appendChild(row);
    composer.appendChild(surface);

    return {
      attachmentsContainer: attachmentsContainer,
      attachButton: attachButton,
      composer: composer,
      fileInput: fileInput,
      fullscreenButton: fullscreenButton,
      publishButton: publishButton,
      textarea: textarea
    };
  }

  function createPlusIcon() {
    return [
      '<svg viewBox="0 0 24 24" aria-hidden="true">',
      '<path d="M12 5v14"/>',
      '<path d="M5 12h14"/>',
      "</svg>"
    ].join("");
  }

  function createSendIcon() {
    return [
      '<svg viewBox="0 0 24 24" aria-hidden="true">',
      '<path d="M12 5v14"/>',
      '<path d="M7 10l5-5 5 5"/>',
      "</svg>"
    ].join("");
  }

  global.initializeComposer = initializeComposer;
})(window);
