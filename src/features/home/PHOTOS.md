# Home page photos (public/images/home)

All photos come from [Unsplash](https://unsplash.com) and are used under the
[Unsplash License](https://unsplash.com/license) (free for commercial use, no
permission needed). Each was downloaded at 3200 px wide, checked at 100 % for
sharpness, then saved in two formats and a few widths:

- `<name>-<width>.avif` (smallest, newest browsers)
- `<name>-<width>.webp` (everyone else)

Camera details (EXIF) were removed; the colour profile was kept.

| File name | What it shows | Unsplash photo |
| --- | --- | --- |
| `hero` | White sedan at night under a teal street light | `photo-1624085568108-36410cfe4d24` |
| `road-stars` | 4WD on a sandy track under the Milky Way | `photo-1556634202-129a046351c0` |
| `economy` | Small blue hatchback | `photo-1541899481282-d53bffe3c35d` |
| `compact` | White Toyota Corolla by the sea | `photo-1623869675781-80aa31012a5a` |
| `midsize` | Grey Toyota Camry | `photo-1621007947382-bb3c3994e3fb` |
| `suv` | Silver 4WD on a dirt road | `photo-1622893288761-823ba60f17a6` |
| `van` | Black people-mover at sunset | `photo-1724479839764-65981526641d` |
| `luxury` | Black luxury sedan | `photo-1797680869677-33e2a71748e2` |

Open any of them at `https://images.unsplash.com/<Unsplash photo>`.

To add or replace a photo, save it in the same widths as its neighbours
(see `SitePhoto` in `src/components/shared/SitePhoto.tsx`).
