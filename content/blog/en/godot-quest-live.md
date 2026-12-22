---
title: "Building Quest Live: Editing a Running Quest App from Godot"
date: "2026-12-22"
description: "An open-source Godot plugin that sends scene and code changes from the Mac editor to a running Quest app."
tags: ["godot", "quest3"]
---

![Quest Live](/blog/images/quest-live-thumbnail.png)

I built [Quest Live](https://github.com/0dot77/godot-quest-live), an open-source Godot plugin. Change a scene or code in Godot on the Mac, and the change reaches the app already running on the Quest. I made it so I would not have to take the headset off or reinstall the APK every time.

It runs on Godot 4.8, macOS on Apple Silicon, and Quest 3. The license is MIT. I wrote the code together with AI agents (Codex and Claude), and noted that AI use on the store listing too.

## What changes without reinstalling

- Position, rotation and scale
- Materials, lights and text
- GDScript
- Adding and removing nodes
- GLB models and textures
- Automatic reload on save

Ordinary script variables keep their values across a scene reload. Arrays, dictionaries, objects, `@export` fields and fields starting with an underscore are not restored automatically. If a transfer is cut off, it resumes where it stopped.

<img src="/blog/images/quest-live-dock-en.png" width="300" alt="Quest Live dock in the Godot editor" />

## Two problems along the way

**Movement stuttered.** A new connection was made every 200 ms. I switched to one persistent connection, sending 30 times per second with 45 ms of interpolation. In a four-second test, the headset acknowledged all 120 changes.

**Hand tracking hid the controllers.** Controllers are now checked first, and it switches to hands automatically when you put them down.

## What I measured

On Quest 3, I replaced the scene 10 times in a row. All 10 succeeded without reinstalling the APK. The median time until the app answered "applied" was 227 ms, leaving out the one transfer I disconnected on purpose. This is not display latency. It does not include the time it takes to appear on screen.

## Quest Live Spatial

Quest Live Spatial 0.3.0 is an optional plugin in the same repository.

- Imports the scanned room into the editor (90,904 vertices, 183,068 triangles)
- A cube moved in the headset shows up in the editor (9 out of 9 times)
- Shows the headset, both hands and the controllers live in the editor

## Limits

- Android permissions and native plugin changes still need a rebuild.
- VR Preview straight from the Mac is experimental. It can hang on exit.
- Wireless ADB (Android's debugging connection) is not encrypted. Use it only on a Wi-Fi you trust.
- Alignment accuracy with the real room, recovery from sleep and depth occlusion are not verified yet.

## One day

December 22, Korea time.

- 00:10 First version and repository
- 13:34 Connected to a real Quest 3
- 13:44 Smoother movement
- 14:50 v1.0.0
- 14:55 Published on GitHub
- 15:12 Submitted to the Godot Asset Store
- 15:22 Started on Spatial
- 16:39 Wireless ADB
- 17:50 Imported the scanned room
- 18:31 Confirmed hand and controller tracking
- 18:36 Submitted 1.1.0 to the store

## Where it stands

The only GitHub release is [v1.0.0](https://github.com/0dot77/godot-quest-live/releases/tag/v1.0.0), and Spatial and wireless ADB are not part of it. 1.1.0 is in the repository as a development version. As of 18:36 on December 22, the store submission was waiting for review.

Test conditions are in [compatibility.md](https://github.com/0dot77/godot-quest-live/blob/main/docs/compatibility.md), and Spatial is described in [scene-mesh.md](https://github.com/0dot77/godot-quest-live/blob/main/docs/scene-mesh.md).
