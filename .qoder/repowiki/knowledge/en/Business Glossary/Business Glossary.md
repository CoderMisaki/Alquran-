---
kind: business_term
name: Business Glossary
category: business_term
scope:
    - '**'
---

### Surah
- Definition：A chapter of the Quran; the app enumerates 114 surahs, each with Arabic name, Indonesian translation, number of ayahs, and revelation type. Tapping a surah card loads its detail view showing Arabic text plus Indonesian and English transliteration.
- Aliases：surah、surat

### Ayah
- Definition：A verse within a surah; each ayah item carries `numberInSurah`, optional `juz`, Arabic `text`, and translation fields. Ayahs are validated against per-surah limits defined in `SURAH_AYAH_LIMITS` and capped by length constraints in `validateApiAyahArray`.
- Aliases：ayat

### Juz
- Definition：One of 30 equal divisions of the Quran used for reading plans; the app supports filtering the surah list by juz and fetching juz-scoped ayah lists from the API. Juz numbers are bounded 1–30.
- Aliases：juz、juzi

### Continue Reading banner
- Definition：A dismissible top banner that reopens the last-read surah and scrolls to the saved ayah position; it can be swiped left to dismiss and clears the stored last-read position on swipe-out.
- Aliases：continue-reading、CR banner

### Lock mode
- Definition：A reading aid that hides ayahs outside a user-specified start/end range inside the current surah; toggled via a modal dialog and indicated by a lock/unlock icon in the detail view.
- Aliases：lock、unlock
