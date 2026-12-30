# Mo — Movies & Series

A mobile-first movie and series discovery PWA.

## Prototype features
- Responsive dark cinematic interface
- Trending movies and TV metadata through TMDB
- Search across movies and series
- Popular movies, series, Korean TV and animation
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
Mo is a discovery interface, not a source of copyrighted video streams. “Find where to watch” opens a provider-availability search. Playback can only be added for content Mo owns, public-domain works, or streams licensed for embedding/distribution.

This prototype stores the TMDB token in browser local storage. A public production service should move API requests behind a secure server-side proxy so credentials are not exposed.

This product uses the TMDB API but is not endorsed or certified by TMDB.