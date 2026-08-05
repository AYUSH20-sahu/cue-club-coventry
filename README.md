# The Cue Club Coventry

A cinematic redesign of [cueclubcoventry.com](https://www.cueclubcoventry.com/) that reimagines the club as a premium, immersive digital experience.

This project was built for a design challenge centered on originality, motion design, and technical polish. Instead of a standard business site, the experience leans into atmospheric storytelling, dark-luxe visuals, and interactive moments inspired by modern award-winning web work.


## What's Inside

- Full-screen cinematic hero with Three.js ambient particles
- Smooth, scroll-driven storytelling with GSAP ScrollTrigger
- Interactive Tables & Facilities cards with a procedural scan-reveal effect
- Scoreboard-style stat counters and kinetic wordmark animation
- Pricing, membership, events, and contact sections tailored to the club
- Mobile menu, accessibility basics, and graceful fallbacks when motion libraries are unavailable

## Tech Stack

- Vanilla HTML, CSS, and JavaScript
- Three.js for the hero particle field
- GSAP + ScrollTrigger for reveals and scroll-based animation
- Lenis for smooth scrolling behavior
- No build step and no framework required

## Local Development

Open the site directly in a browser or serve it locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Design Approach

The experience was designed around the real identity of Cue Club Coventry: a private members' venue for pool, snooker, darts, poker, and live sports. The visual language uses deep felt greens, brass accents, warm cream typography, and scoreboard-inspired details to feel more like an upscale venue experience than a generic marketing site.

Rather than relying on stock video or heavyweight assets, the standout effects are built procedurally in code:

- The hero atmosphere is driven by a Three.js particle field
- The Tables & Facilities cards use canvas-painted felt textures and a scroll-scrubbed scan reveal
- The marquee, counters, and kinetic headline work as motion accents that guide the page narrative

The result is a fast, static, deployable site that still feels cinematic and premium.

## Notes

- The contact form is front-end only for the demo
- All content and structure were tailored to support the challenge brief
- The project is intentionally dependency-light and easy to deploy as a static site
