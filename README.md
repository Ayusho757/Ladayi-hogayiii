# Lafda Centre

Lafda Centre is a browser-based 3D fighting game served by Node.js, Express and Socket.IO. The same six project files are kept in the repository root.

## Player profiles and tags

- Enter a unique username (3–18 characters) and choose **Create Profile**.
- The server assigns the next global player tag (`#1`, `#2`, and so on).
- The profile token is saved in this browser so the username and tag load again on return.
- Usernames are unique across the server registry. A tag is only durable across deploys if the host uses persistent storage.

### Render persistent storage

Create/attach a persistent disk to the web service, mount it at `/var/data`, and add the environment variable `DATA_DIR=/var/data`. Without a persistent disk, the local registry file may be lost when the service is recreated or redeployed; tags cannot then be guaranteed permanent. Back up `players.json` before moving the service.

## Run

```bash
npm install
npm start
```

The server serves `index.html`, `style.css`, and `game.js` from the repository root. It exposes `/api/register` and `/api/me` for player profiles and Socket.IO for rooms.

## Controls

- Move: WASD or arrow keys (mobile directional pad also works)
- Punch: Space / PUNCH
- Kick: J / KICK
- Special: K / SPECIAL
- Guard: hold Shift / GUARD

## Online play

Create a room, share its six-character code, and have another registered player join. The host starts the match when both players are in the room.
