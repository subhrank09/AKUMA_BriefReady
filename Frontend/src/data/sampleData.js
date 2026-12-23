export const EXAMPLE_PROMPTS = [
  {
    id: 'portfolio',
    label: 'Portfolio Website',
    text: 'Build a sleek portfolio website for my design studio with case studies, animations, and a contact form. Need it ready fast.',
  },
  {
    id: 'restaurant',
    label: 'Restaurant Website',
    text: 'Need a website for our restaurant with menu showcase, reservation inquiry, and mobile-friendly layout.',
  },
  {
    id: 'ecommerce',
    label: 'E-commerce Store',
    text: 'I need a modern website for my clothing brand as soon as possible. Needs product cards, cart flow, and clear timeline.',
  },
];

export const DEFAULT_ANALYSIS = {
  confirmed: [
    { label: 'Project type: Website', evidence: '"a modern website for my brand"' },
    { label: 'Timeline: As soon as possible', evidence: '"as soon as possible"' },
    { label: 'Brand: Clothing Brand', evidence: '"for my clothing brand"' },
    { label: 'Goal: Professional Design', evidence: '"professional and clean design"' },
    { label: 'Key pages: Home, About, Shop, etc.', evidence: '"pages like Home, About, Shop"' },
  ],
  unclear: [
    { label: 'Budget: Not specified', evidence: 'No budget range mentioned' },
    { label: 'Preferred style', evidence: '"modern" is subjective' },
  ],
  missing: [
    { label: 'Target audience', evidence: 'Not specified' },
    { label: 'Content / images', evidence: 'Not provided' },
    { label: 'Deadline', evidence: 'Not mentioned' },
  ],
  questions: [
    'What is your target audience (age group, interests)?',
    'Do you have a budget (approximate range)?',
    'What is the preferred design style?',
    'Are there any specific features (e.g. login, payments)?',
    'What is the deadline for the project?',
  ],
  brief: {
    overview:
      'A modern website for a clothing brand, focused on showcasing products with a clean, minimal design and smooth user experience.',
    requirements: [
      'Modern website for clothing brand',
      'Responsive design (mobile + desktop)',
      'Fast loading and smooth UX',
      'Brand: Clothing Brand',
      'Goal: Professional Design',
    ],
    unresolved: [
      'Preferred colour scheme (To be confirmed)',
      'Specific pages e.g. Blog (To be confirmed)',
      'Deadline for the project (To be confirmed)',
    ],
    deliverables: [
      { id: 1, label: 'Responsive Website Design', done: true },
      { id: 2, label: 'Product Showcase', done: true },
      { id: 3, label: 'About Page', done: true },
      { id: 4, label: 'Contact Form', done: true },
      { id: 5, label: 'Blog Section', done: false },
      { id: 6, label: 'SEO Optimization', done: false },
    ],
  },
};