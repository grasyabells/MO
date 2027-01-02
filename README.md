# Mo — Movies & Series

A mobile-first movie and series discovery PWA.

## Prototype features
- Responsive dark cinematic interface
- Trending movies and TV metadata through TMDB
- Search across movies and series
- Popular movies, series, Korean TV and animation
- Open Cinema catalogue of declared public-domain films from the Internet Archive
- In-app HTML5 playback for verified public-domain MP4 files
- Continue Watching with saved progress for compatible sources
- Detail view with synopsis and cast
- Local watchlist
- Philippines availability search via JustWatch
- Installable PWA shell

## Setup
1. Deploy with GitHub Pages: Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
2. Open the site and tap the gear icon.
3. Add a TMDB API Read Access Token from https://www.themoviedb.org/settings/api.
4. Save to load live titles and search.

## Legal and security notes
Mo does not host or redistribute films. Open Cinema queries the Internet Archive Prelinger collection and checks each item's declared public-domain licence before enabling playback. Internet Archive metadata and files remain hosted by the Archive. Commercial movies and series require separate authorization and are not unlocked by this feature.

This prototype stores the TMDB token in browser local storage. A public production service should move API requests behind a secure server-side proxy so credentials are not exposed.

This product uses the TMDB API but is not endorsed or certified by TMDB.