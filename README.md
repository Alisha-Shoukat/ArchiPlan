# ArchiPlan 3D Pro
Needs Node 20.11+ and MongoDB (local or Atlas).

## Run
1. `npm run setup`
2. Copy `server/.env.example` to `server/.env`; set MONGO_URI and JWT_SECRET.
3. `npm run dev`, then open http://localhost:5173

## Structure
client/src: pages, components (canvas, viewport3d, inspector, common), hooks, services, utils, constants, styles.
server: config, models, controllers, routes, middleware.

## Shortcuts
Ctrl+Z undo, Ctrl+Y redo, Ctrl+D duplicate, Ctrl+S save, Del delete, arrows nudge 1 ft.

## Not implemented
Walkthrough mode, isometric/top-down presets, wall cutaways, doors, windows, stairs, resize handles (use the inspector), textures (colours only).
Templates are single-floor starting layouts. Cost rates are placeholders in client/src/constants.
No autosave: press Save. Tokens are kept in localStorage; harden before public deployment.
