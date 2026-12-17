# Kavin P. — Developer Portfolio

Minimalist dark neon developer portfolio built from scratch with **HTML5**, **CSS3**, **Vanilla JavaScript**, **GSAP + ScrollTrigger**, **Lenis**, and **Lucide Icons**.

## Project Structure

```
portfolio/
├── index.html
├── css/
│   ├── style.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── animations.js
│   ├── interactions.js
│   └── main.js
├── assets/
│   ├── images/
│   │   ├── medimind.svg
│   │   ├── agro-ai.svg
│   │   ├── trace-ai.svg
│   │   └── resq-link.svg
│   └── icons/
│       └── favicon.svg
└── README.md
```

## Features

- **Centered Atmospheric Hero**: Typographic intro (`KAVIN P.`) highlighting ECE, Embedded Systems & IoT, Full-Stack Development, and AI over a multi-layered green-to-mint-to-cyan gradient glow.
- **Editorial Sections**: About Me (with Embedded Systems & IoT as primary specialization), Academic Timeline, Interactive Technical Skills Matrix, Featured Projects (4 systems with problem/innovation insights and detail modal), Filterable Experience & Achievements Timeline, Contact, and Minimal Footer with dynamic copyright year.
- **Motion & Interaction**: Single-loop Lenis + GSAP ScrollTrigger sync, scroll progress bar, active nav indicator, desktop custom cursor aura, back-to-top control, `prefers-reduced-motion` support, and graceful fallbacks if CDN libraries are unavailable.

## Customization Notes

- **Contact Form**: Connect `#contact-form` to a form endpoint (such as Formspree) if server-side email delivery is desired. Direct contact email: `nrpkavin@gmail.com`.
- Fill in editable slots in `#experience` once hackathon, competition, and internship dates are finalized.
