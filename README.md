# The Burger Edit

A scroll-driven 3D burger and concept menu for an unofficial Buffalo Burger redesign, built with React, React Three Fiber, and GSAP.

> **Unofficial concept.** This is an independent portfolio project. The menu, burger names, prices, and visuals are illustrative. The site has no affiliation with Buffalo Burger.

<!-- Demo video: upload the 3D sequence MP4 through GitHub's web editor and keep the generated URL on its own line here. -->
<!-- Live demo: add the deployed URL here once the site is published. -->

<p align="center">
  <img src="docs/burger-layers.webp" width="420" alt="A 3D cheeseburger separated into six labelled layers: sesame bun, leaf lettuce, tomato, melted cheese, smashed beef, and toasted bun.">
</p>
<p align="center"><em>Scrolling separates the burger into six labelled layers before it reassembles and packs into its carton.</em></p>

## The 3D interaction

The opening section is a single scroll-driven sequence:

1. The burger floats over the grill glow while the sear readout starts at 100°C.
2. As you scroll, it separates into six labelled layers and the readout climbs to 230°C.
3. The layers reassemble, the camera tilts down, and the burger drops into a takeaway carton.
4. Fries, a dip, and a shake follow before the lid closes.

Scroll back up to play the sequence in reverse, or use the pause control to hold the idle rotation.

The meshes and lighting are generated in the browser. A food texture atlas is mapped to the geometry in object space, so surface detail stays attached as the burger rotates. React Three Fiber and Drei render the scene, and GSAP ScrollTrigger drives the choreography.

**Fallbacks**

- **Phones and narrow screens** open with a photograph. Tap **View in 3D** to load the scene.
- **Reduced motion** or **no WebGL support** keeps the photograph in place of the scene. The menu, box, builder, and reservation sections remain fully usable, and reduced motion also turns off the scroll reveals.
- The 3D scene is loaded as a separate chunk, so the page and the fallback photograph appear first.

## Also on the page

- **Burger builder.** Choose a base and toppings to see the price, estimated weight, and calories update. Items from the lineup and the builder share one order draft with concept prices in EGP.
- **Demo reservation.** Pick a date, a time in Cairo, and a party size, then confirm. Nothing is sent anywhere, and all selections reset on reload.

## Run locally

Requires Node.js 22 or later and npm 10.5.1 or later. The locked dependency tree includes `camera-controls`, a dependency of Drei, which declares these minimum versions.

```bash
npm ci
npm run dev
```

`npm ci` installs the exact versions recorded in `package-lock.json`.

Open the URL printed by Vite. To review the production bundle locally, run `npm run build` and then `npm run preview`.

Both servers listen on `localhost` only. To test on a phone on the same network, opt in to LAN access for that session:

```bash
npm run dev -- --host
npm run preview -- --host
```

Vite then prints a network URL to open on the phone. Use this only on a network you trust.

### Showcase tour

Add `?showcase=1` to the local URL, for example `http://localhost:5173/?showcase=1`, for an automatic scroll tour. It starts after a three-second countdown once the scene is ready and continues through the rest of the page. Press **Space** to pause or resume, **Esc** to stop, or reload to replay. Reduced-motion preferences disable the tour. On a phone or narrow viewport, tap **View in 3D** first.

## Built with

React 19 · Vite · Three.js · React Three Fiber · Drei · GSAP ScrollTrigger · Lucide icons

## Assets and credits

The four WebP images in `src/assets/` are original demo visuals created with the built-in ImageGen tool. The briefs were warm, photorealistic editorial shots of a sesame cheeseburger, a smoky barbecue burger with crisp onions, a serrano double cheeseburger, and patties sizzling on a griddle. Anton, Inter, and JetBrains Mono are served locally with their SIL Open Font License files in `src/assets/fonts/`.

`src/assets/burger-materials.jpg` is an ImageGen texture atlas. Its brief was a full-bleed 2 × 2 grid of brioche crust, seared ground beef, green lettuce veins, and melted cheddar under even diffuse light. The atlas supplies surface color and relief for the 3D meshes.

`src/assets/food-surface-details.jpg` is an ImageGen atlas for the updated 3D food. Its brief was a 2 × 3 grid of crispy potato skin, a chocolate-swirled shake, whipped cream, cut tomato, brioche crumb, and greaseproof paper under diffuse light.

The built-in ImageGen tool also created `src/assets/burger-box.jpg`. Its brief called for an open espresso-black takeaway carton with fries and a custom B monogram.

`docs/burger-layers.webp` is a screenshot of this project's own 3D scene.
