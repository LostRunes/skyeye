import { ik } from '../cdn'

// KIIT MUN 2026 recap for the Events page: the Sky Eye stall, our drones and
// the sky advertising flown over the event. Media lives on ImageKit under
// /skyeye/mun2026 (picked from the team's Drive folders).
const img = (name, tr = 'w-1200,q-78') => ik(`mun2026/${name}`, tr)
const vid = (name) => ik(`mun2026/video/${name}.mp4`, 'orig-true')
const vidPoster = (name) => ik(`mun2026/video/${name}.jpg`, 'w-1280,q-78')

export const MUN_RECAP = {
  id: 'kiit-mun',
  kicker: 'PAST EVENT · 27–29 NOVEMBER 2026 · KIIT CAMPUS 6, BHUBANESWAR',
  title: 'KIIT MUN 2026',
  role: 'Associate sponsor',
  lede: 'Sky Eye Technology was the associate sponsor of KIIT Model United Nations 2026 — three days of debate and diplomacy at KIIT, Bhubaneswar.',
  body: [
    'We ran the Sky Eye stall at Campus 6 for all three days: our drones on display, live demos and a steady crowd of delegates finding out about drone training and careers.',
    'After dark, we took the brand to the sky. Our heavy-lift drone flew illuminated sky advertising above the event — the kind of display people stop, film and share.',
  ],
  facts: [
    { icon: 'workspace_premium', label: 'Associate sponsor' },
    { icon: 'campaign', label: 'Sky advertising, live' },
    { icon: 'storefront', label: 'Sky Eye stall · 3 days' },
    { icon: 'flight', label: 'Heavy-lift drone flights' },
  ],
  // [{ src, full, alt, wide? }]
  photos: [],
  // [{ src, poster, title }]
  videos: [],
}

export { img as munImg, vid as munVid, vidPoster as munPoster }
