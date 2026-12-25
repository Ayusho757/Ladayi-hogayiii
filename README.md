# LAFDA CENTRE — PC 3D Build

A PC-first browser fighting-game project with a Three.js 3D arena, stylized procedural fighter models, cinematic lighting, bloom, CPU practice, local mode, and Socket.IO room-code multiplayer foundation.

## Run on Windows / PC

1. Install Node.js 20 or newer: https://nodejs.org/
2. Extract this ZIP.
3. Open the extracted `lafda-centre-v2` folder.
4. In the folder address bar, type `cmd` and press Enter.
5. Run:

   ```bash
   npm install
   npm start
   ```

6. Open http://localhost:3000 in Chrome or Edge.

Three.js and its post-processing modules load from jsDelivr, so the browser needs an internet connection.

## Controls

- Move: `W A S D` or arrow keys
- Punch: `Space`
- Kick: `J`
- Special: `K`
- Guard: click/tap Guard

## Online room codes

The host runs the Node server and clicks **Create Room**. The friend opens the same public server URL, enters the six-character code, and clicks **Join**. The host starts when the lobby shows both players.

For friends outside your network, deploy the whole Node project to a Node-capable host (Render, Railway, Fly.io, etc.). GitHub Pages alone cannot run the Socket.IO server. Use the public HTTPS URL of the deployed server for both players.

## Current build scope (honest status)

- The 3D arena, lighting, bloom, fighter silhouettes, and outfit details are generated in Three.js at runtime. They are stylized procedural models, not hand-sculpted AAA assets or motion-captured animation.
- CPU practice and the basic combat loop are included.
- Room creation/joining, lobby updates, player position updates, attack events, and basic distance-based health updates are wired through Socket.IO.
- This is a substantial visual/gameplay foundation, not a finished commercial-quality fighting game. A production release still needs bespoke high-resolution character sculpts, rigged animation sets, sound, polished hit detection, matchmaking/friends, reconnection handling, and extensive testing.
