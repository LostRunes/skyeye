// Every image, clip and drone frame on the site is served from ImageKit —
// nothing heavier than a favicon ships in the repo.
export const CDN = 'https://ik.imagekit.io/eslimd17h'

const withTr = (url, tr) => (tr ? `${url}?tr=${tr}` : url)

/** Site asset under /skyeye, optionally with an ImageKit transform string. */
export const ik = (path, tr) => withTr(`${CDN}/skyeye/${path}`, tr)

/** Field photo picked from the company Drive, e.g. photo('agri', 131). */
export const photo = (cat, n, tr = 'w-1200,q-75') =>
  ik(`photos/${cat}/${cat}-${String(n).padStart(3, '0')}.jpg`, tr)

/** Photo supplied directly by the team, under /skyeye/photos/new. */
export const newPhoto = (name, tr = 'w-1200,q-78') => ik(`photos/new/${name}.png`, tr)

/**
 * Clip under /skyeye/video, served as the original upload. The ImageKit plan's
 * video-transformation quota is used up, so resized variants and generated
 * thumbnails return 403; `orig-true` bypasses processing entirely. Only clips
 * light enough to stream as-is (a few MB to ~20 MB, all H.264) are used.
 */
export const clip = (name) => ik(`video/${name}.mp4`, 'orig-true')

/**
 * Footage hosted on Cloudinary, resized and compressed on delivery
 * (the 4K originals are 15–68 MB; at 1600px wide they are ~1–3 MB).
 */
const CLD = 'https://res.cloudinary.com/mnwkyinw/video/upload'
export const cloudVideo = (path, tr = 'q_auto:eco,w_1600') => `${CLD}/${tr}/${path}.mp4`
/** A still frame from a Cloudinary video, at `sec` seconds. */
export const cloudFrame = (path, sec = 1, w = 1600) => `${CLD}/so_${sec},w_${w},q_auto/${path}.jpg`

/** Short, compressed hover preview of a clip in Cloudinary's skyeye/video folder. */
export const previewClip = (name, w = 720) => cloudVideo(`skyeye/video/${name}`, `q_auto:eco,w_${w},du_12,ac_none`)

/**
 * Our real sky advertising, from KIIT MUN 2026: the photo (LED banner glowing
 * over the stall lane, lightly sharpened) and the clip of the heavy-lift drone
 * lifting the banner in front of the crowd.
 */
export const SKYAD = {
  img: (tr = 'w-1200,q-80') => ik('mun2026/skyad-night-04.jpg', `${tr},e-contrast,e-sharpen-40`),
  // the LED banner hanging front-on under the drone, playing ads, crowd watching
  video: ik('mun2026/video/skyad-banner-01.mp4', 'orig-true'),
  poster: ik('mun2026/video/skyad-banner-01.jpg', 'w-900,q-82'),
  alt: 'Sky Eye LED banner flown by drone over the crowd at KIIT MUN 2026, with students filming it',
}

/** Clips that the matching card images were taken from (hover to play). */
export const CLIPS = {
  skyvertising: SKYAD.video,
  media: previewClip('wedding-aerial'),
  fpv: previewClip('fpv-resort'),
  mapping: previewClip('survey-pothole-ai'),
}

export const FOOTAGE = {
  hero: 'v1792770318/16853015_3840_2160_30fps',
  road: 'v1792770358/13623219_3840_2160_30fps',
  skyline: 'v1792770457/15891923_3840_2160_50fps',
}

/** Poster still for a clip — a plain image under /skyeye/stills. */
export const poster = (name) => ik(`stills/${name}.jpg`, 'q-80')

// Photographs cut out of the brochure pages and stored as their own images
// (the PDF itself is not published).
export const brochureCrop = (name, tr = 'w-900,q-80') => ik(`skyvertising/${name}.jpg`, tr)

/** The standalone courses site (see main.jsx). */
export const COURSES_SITE = 'https://courses.skyeyetechnology.in'

export const CONTACTS = {
  address: 'Qtr No. SE 3/7, Satyanagar, Bhubaneswar, Odisha',
  email: 'skyeyetechnology111@gmail.com',
  people: [
    { name: 'Jagannath Tripathy', role: 'Founder', phone: '+91 84550 41474', tel: '+918455041474' },
    { name: 'Shreyas Mishra', role: 'Marketing & communications', phone: '+91 94374 71920', tel: '+919437471920' },
  ],
  whatsapp: 'https://api.whatsapp.com/send?phone=918455041474',
  social: [
    { label: 'YouTube', href: 'https://www.youtube.com/@skyeyetechnology' },
    { label: 'Instagram', href: 'https://www.instagram.com/goset.official/' },
    {
      label: 'Facebook',
      href: 'https://www.facebook.com/people/Skyeye-India/pfbid021BZLacsoCbSNdBtmk6pY12bMM5wNoAQjxi1DVP2eNjSAm14mekmuSVg35puBDTxWl/',
    },
    { label: 'Linktree', href: 'https://linktr.ee/skyeyetechnology111' },
  ],
}
