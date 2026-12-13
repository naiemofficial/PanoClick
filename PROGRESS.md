# PanoClick redesign (static HTML, CSS, JS; no backend yet)
Plan doc: https://claude.ai/artifact/C9e1UXvHh4LnijbCZa4ZTD

## Sessions
1. [x] Layout, light/dark theme, Home
2. [x] Page transitions, language switcher (English only), contact footer; Virtual Tours (Real Estate 360, 3D Gaussian Splatting, Aerial 360), then Google & Maps (Street View, My Maps)
3. [ ] Studio (Product 360, Digital Menu) and Pricing with proposed prices (BDT)
4. [ ] Contact <-> Quotation switch, multi-step form with per-service fields (frontend only)
5. [ ] Legal pages, polish, mobile check, then decide backend

## Decisions
- Email: contact@panoclick.com
- Virtual tours get the most enquiries: list them first
- Hide Event Photography and Animated Map until later
- Copy ideas from panorastudio.com (do not copy text); UI reference istiakahmedsourav.com; no "Athlete" mode

## Needed from owner
- (done) Reference design received as screenshots and recording; applied
- Confirm: WhatsApp works on +880 1836-969709; 'Confirm scope and price' commitments; Facebook link
- Run tools/download-images.sh and commit assets/img
- (done) GitHub repository: naiemofficial/PanoClick, preview on GitHub Pages
- Client logo files, if they are real clients

## How to edit
Pages are generated: change tools/build.py, run `python3 tools/build.py`. Do not edit the .html files by hand.
