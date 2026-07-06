# Reusable Mobile Composer

Portable mobile-first input composer built with plain HTML, CSS, and JavaScript.

## Run

Open `index.html` directly in a browser, or serve the folder with any static server.

## Reuse

Copy these folders into another project:

- `css/`
- `js/`

Create a mount element:

```html
<div id="composer-mount"></div>
```

Load the files in this order:

```html
<link rel="stylesheet" href="./css/composer.css">
<link rel="stylesheet" href="./css/attachments.css">
<link rel="stylesheet" href="./css/fullscreen.css">
<link rel="stylesheet" href="./css/animations.css">

<script defer src="./js/utils.js"></script>
<script defer src="./js/autosize.js"></script>
<script defer src="./js/attachments.js"></script>
<script defer src="./js/fullscreen.js"></script>
<script defer src="./js/publish.js"></script>
<script defer src="./js/composer.js"></script>
```

Initialize the component:

```html
<script>
  initializeComposer({
    target: "#composer-mount",
    placeholder: "Ask",
    maxRows: 8,
    onPublish: function (payload) {
      console.log(payload.text, payload.attachments);
    }
  });
</script>
```
