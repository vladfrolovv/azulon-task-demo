# Azulon Task · web demo

The landing page and the browser build of [Azulon Task](https://github.com/vladfrolovv/azulon-task), a small 3D inventory game made in Unity 6.

**Play:** https://vladfrolovv.github.io/azulon-task-demo/

**Video walkthrough:** https://vladfrolovv.github.io/azulon-task-demo/video/

## What is here

| Path | What |
| --- | --- |
| `index.html`, `assets/style.css`, `assets/page.js`, `assets/player.js` | The landing page. Plain HTML, CSS and JavaScript, no build step. |
| `video/` | The page with the walkthrough video from YouTube. |
| `assets/video/` | Gameplay video and the short loops, 60 fps, recorded from the game. |
| `assets/img/` | Pictures of all 35 items and the vans, rendered from the game. |
| `play/Build/` | The WebGL build, about 12 MB. The page loads it when you press Play. |

## Update the build

In the game project, on a copy of the project:

```bash
Unity -batchmode -projectPath azulon-task-unity -buildTarget WebGL \
  -executeMethod AzulonTask.Editor.Game.WebBuild.Run -webOut /path/to/webout
```

Copy `webout/Build/` over `play/Build/`. Keep the folder name `webout`: Unity names the files after it.

## Update the video

```bash
Unity -batchmode -projectPath azulon-task-unity \
  -executeMethod AzulonTask.Editor.Game.GameVideoCapture.Run -videoOut /path/to/raw.mp4
```

A scripted player packs two houses. Every frame is rendered and written once, in 4K at 60 fps. It needs ffmpeg.

## Update the item pictures

```bash
Unity -batchmode -projectPath azulon-task-unity \
  -executeMethod AzulonTask.Editor.Content.LandingRenders.Render -landingOut /path/to/pictures
```

It needs `cwebp`.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. The build does not run from `file://`.

## Credits

Models, icons and the Kenney Future font by [Kenney](https://kenney.nl), CC0.
