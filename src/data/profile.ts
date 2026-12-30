/**
 * Personal details, introduction and links.
 *
 * Any link set to null is left off the site. Photographs and the CV are also
 * left off if the file is not there, so nothing ever shows as broken.
 */
export const profile = {
  name: 'Katerina Martinou',
  course: 'Mathematics & Computer Science',
  university: 'University of Oxford',
  college: 'Pembroke College',

  /**
   * Your PhD place. While this is false, the whole site says "prospective" and
   * "subject to confirmation". Change it to true once the place is confirmed and
   * the introduction, About, Research experience and News all update together.
   */
  phdConfirmed: false,

  // The line under your affiliation. `emphasis` is set in a heavier weight.
  next: {
    emphasis: 'Gatsby Computational Neuroscience Unit',
    unconfirmed: {
      before: 'Prospective PhD student at the ',
      after: ', University College London (2027, subject to confirmation).',
    },
    confirmed: {
      before: 'Incoming PhD student at the ',
      after: ', University College London (2027).',
    },
  },

  email: 'katerina.martinou@pmb.ox.ac.uk',
  github: 'https://github.com/KaterinaM2006',
  linkedin: 'https://www.linkedin.com/in/katerina-martinou/',
  scholar: null as string | null, // paste your Google Scholar URL here, in quotes

  // A file inside public/. Do not upload a version that shows your phone number.
  cv: '/cv/Katerina_Martinou_CV.pdf',

  /**
   * Photographs, in order, from src/assets/photos/. The first is the main portrait.
   * With two or more, "previous" and "next" buttons appear under the picture.
   * `mosaic: true` draws the photo out of small neural networks that visitors can zoom into.
   * It works best with a square photo of one face. Set it to false for the plain photo.
   */
  photos: [
    { file: 'portrait.png', alt: 'Portrait of Katerina Martinou in a tartan jacket, facing the camera.', mosaic: true },
    { file: 'neurips.jpg', alt: 'Katerina Martinou presenting her poster at NeurIPS 2026 in Paris.', mosaic: false },
  ],

  // Used by search engines and link previews.
  description:
    'Katerina Martinou is a Mathematics and Computer Science undergraduate at the University of Oxford, researching the theoretical foundations of machine learning.',
};
