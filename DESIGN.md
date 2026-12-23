# Portfolio design

The portfolio introduces Bartosz Litwa and the DoifyNow product family to prospective collaborators.
Its primary journey is introduction, company and product discovery, professional evidence, and contact.
There is no authenticated application in this repository.

## Direction: the workbench

The curly braces from Bartosz's original logo are drawn as thick plywood, painted violet on the face.
Whatever is being built stands between them. The hero shows one object per app on a plywood bench,
rendered in 3D: six DoifyNow apps and Tutorimo. That image carries the personality, so keep everything around it plain: solid
surfaces, ordinary typography, no glow, floating cards or entrance animations.

- Dark theme: ink `#17141f` canvas, `#1e1a29` sections. Light theme: `#ffffff` canvas, `#f3f0fb` sections.
- Brand: `#6d28d9` violet for actions and the mark; pencil yellow `#ffc53d` as a small accent on ink only.
- Type: Gabarito for headings, Hanken Grotesk for text. Both are OFL-licensed, self-hosted and subset
  to Latin and Polish. The licences are in `src/assets/font`.
- Mark: `public/brand-mark.svg`, a solid B with a curly brace cut through it. It works on both
  themes without a filter.
- Products: an object never stands alone. Wherever one appears, the product's official logo, name and
  link sit directly beside or under it.
- Tutorimo: built by Bartosz but not a DoifyNow product. `independent` in `products.json` keeps it out of
  the product family, its count and its map, and gives it its own group below them.
- Images: `src/assets/bench` holds a day and a night render of the same scene. The active theme picks one.
  Desktop splits one bench after the fourth object. Phones show two shelves from the `*-phone.webp` files.
- Layout: a shared 1180px container, left-aligned copy, readable line lengths, and content-based spacing.

```text
Desktop                       Mobile
Name        | What I build    Name
Workbench image               What I build
Company copy | Product map    Workbench image, edge to edge
Featured products             Company copy / product map
Supporting products           Featured / supporting products
Experience                    Experience / certifications
Certifications / answers      Short answers
Contact                       Contact
```

Product copy says what the product does today in the words its own site uses. When a feature is not
live, the card says so. Mobile apps are described as beta until a store listing is public.

The two leading products retain contained surfaces. Supporting products use simple separated entries.
The radial company map becomes a wrapping list on narrow screens. Content remains available at every size.

## Maintenance and acceptance

Theme tokens and shared buttons live in `App.css`; reset, focus, and reduced motion live in `index.css`.
Component styles stay beside their components. Do not add unused utility sets or duplicate Bootstrap spacing.
Use native links for navigation and native buttons for actions. Interactive targets are at least 44px high.
The navigation collapses below 1200px to accommodate Polish labels and all controls without crowding.
Escape closes the innermost open menu; keyboard focus returns to its trigger.

Check both languages and themes at desktop, tablet, 390px, and 320px widths. Review every section,
menu, focus state, slow/failed chunk load, missing image fallback, long content, and reduced motion.
The content is static: there are no data-entry forms, user-created empty collections, or disabled actions.
