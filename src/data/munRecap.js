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
  photos: [
    { src: img('stall-01.jpg', 'w-1400,q-78'), full: img('stall-01.jpg', 'w-2400,q-85'), alt: 'The Sky Eye Technology stall at KIIT MUN at night, with students crowding the counter', wide: true },
    { src: img('front-01.jpg', 'w-1200,h-900,cm-pad_resize,bg-000000,q-82'), full: img('front-01.jpg', 'w-1600,q-88'), tall: img('front-01.jpg', 'w-800,q-84'), alt: 'Our drone flying the LED banner at night — the Sky Eye logo and “Contact us” facing the crowd', skyad: true },
    { src: img('skyad-night-01.jpg'), full: img('skyad-night-01.jpg', 'w-2400,q-85'), alt: 'Our heavy-lift drone flying in the night sky, lights on every arm, banner rig below', skyad: true },
    { src: img('big-drone-02.jpg', 'w-1200,h-900,fo-auto,q-78'), full: img('big-drone-02.jpg', 'w-1600,q-85'), alt: 'The heavy-lift drone carrying a printed banner over the trees' },
    { src: img('front-02.jpg', 'w-1200,h-900,cm-pad_resize,bg-000000,q-82'), full: img('front-02.jpg', 'w-1600,q-88'), tall: img('front-02.jpg', 'w-800,q-84'), alt: 'The same flight playing a full-colour client-style ad on the LED banner', skyad: true },
    { src: img('skyad-night-04.jpg'), full: img('skyad-night-04.jpg', 'w-1920,q-85'), alt: 'Drone-lifted LED video banner glowing above the stall lane while students film it', skyad: true },
    { src: img('stall-03.jpg'), full: img('stall-03.jpg', 'w-2400,q-85'), alt: 'Inside the Sky Eye stall: the team demonstrating drone controllers' },
    { src: img('big-drone-01.jpg'), full: img('big-drone-01.jpg', 'w-2400,q-85'), alt: 'The big heavy-lift drone flying a daytime banner against a blue sky' },
    { src: img('drones-02.jpg'), full: img('drones-02.jpg', 'w-2400,q-85'), alt: 'Heavy-lift agricultural drone on display at the stall' },
    { src: img('big-drone-03.jpg'), full: img('big-drone-03.jpg', 'w-2400,q-85'), alt: 'The big drone parked outside the stall at night, with a crowd around it' },
    { src: img('skyad-night-02.jpg', 'w-1400,q-78'), full: img('skyad-night-02.jpg', 'w-2400,q-85'), alt: 'The team readying the LED banner beside the heavy-lift drone before a night flight', wide: true },
    { src: img('stall-02.jpg'), full: img('stall-02.jpg', 'w-2400,q-85'), alt: 'Sky Eye stall by day: drones and brochures on the table, the team talking to visitors' },
    { src: img('crowd-01.jpg'), full: img('crowd-01.jpg', 'w-2400,q-85'), alt: 'Students gathered at the Sky Eye stall counter' },
    { src: img('drones-03.jpg'), full: img('drones-03.jpg', 'w-2400,q-85'), alt: 'Visitors trying compact drones and controllers at the stall' },
  ],
  videos: [
    { src: vid('skyad-02'), poster: vidPoster('skyad-02'), title: 'Our heavy-lift drone lifting the LED banner in front of the crowd at KIIT MUN' },
    { src: vid('aerial-lead'), poster: vidPoster('aerial-lead'), title: 'From our second drone: the glowing banner above the crowd and the stall row' },
    { src: vid('logo-flyin'), poster: vidPoster('logo-flyin'), title: 'The drone flying in with the Sky Eye “Contact us” banner', tall: true },
    { src: vid('skyad-banner-01'), poster: vidPoster('skyad-banner-01'), title: 'The LED banner, front-on, playing ads above the crowd', tall: true },
    { src: vid('skyad-banner-02'), poster: vidPoster('skyad-banner-02'), title: 'A client’s ad flown high in the night sky', tall: true },
    { src: vid('skyad-01'), poster: vidPoster('skyad-01'), title: 'The LED video banner over the stall lane, with students filming it' },
    { src: vid('skyad-04'), poster: vidPoster('skyad-04'), title: 'Sky Eye on the LED banner, high in the night sky' },
  ],
}

export { img as munImg, vid as munVid, vidPoster as munPoster }
