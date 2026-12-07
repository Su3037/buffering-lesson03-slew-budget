# Handoff state · 交接状态

_Last updated: 2026-12-07._

## Where the work lives

- Repository: <https://github.com/Su3037/buffering-lesson03-slew-budget> (`main`), published by GitHub Actions to
  <https://su3037.github.io/buffering-lesson03-slew-budget/>.
- The music for the 科普 film is the owner's private file (`/mnt/project-files/private-music/wenever.m4a` in the
  build environment, or `BUF_MUSIC_WENEVER`). It is never committed; only cue times are (`content/music/wenever.json`).
- Narration takes are committed in `media-source/voice/`; the TTS models are not (steps in `docs/REPRODUCIBILITY.md`).

## Done

Single page in the course house style with ten numbered sections in zh and en; four films × two languages (music,
narrated, reading, narrated walkthrough of the real page); lab with fixed-limit and change-the-requirement modes,
step-through arithmetic, waveform, snapshots and "Open this frame in the lab"; 8 challenges graded on answers or the
real lab net; 7-item quiz; 13 slides (PDF + PPTX, zh/en); in-browser Python (21 cases) with waveform cards.
Results: `docs/verification.md`.

## Not done, and what to do next

1. **Listening test of the voice.** Only an automatic screen exists (`scripts/voice/asr_check.py`).
2. **Submission.** `docs/submission-draft.md` is a draft for issue #55; it has not been posted.
