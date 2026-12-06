/** Support FAQs. Every answer restates the solar-ink rule accurately. */
export const supportFaqs: Array<{ q: string; a: string }> = [
  {
    q: 'Do I color the solar background myself?',
    a: 'No. The solar ink is printed around the illustration at manufacture. You color the line art with the permanent markers in the kit.',
  },
  {
    q: 'Will the solar ink cover my coloring?',
    a: 'Never. It is printed only in the background area and never enters the drawing.',
  },
  {
    q: 'How much of the shirt is printed?',
    a: 'Just the front. The whole design — the line art and the solar background around it — is printed inside one panel on the chest. We do not print across the rest of the shirt.',
  },
  {
    q: 'What markers should I use?',
    a: 'The permanent fabric markers supplied with the kit. Other permanent fabric markers work too.',
  },
  {
    q: 'Can I order one custom shirt?',
    a: 'Design services start at one shirt. Custom bulk printing has a 12-piece minimum.',
  },
  {
    q: 'How long do design concepts take?',
    a: 'We confirm a timeline when we reply to your request.',
  },
];

export const supportKinds: Array<{ name: string; shortName: string; body: string; tint: string; icon: string }> = [
  {
    name: 'Draw my idea from scratch',
    shortName: 'Draw my idea',
    body: 'A designer creates new line art from your description.',
    tint: '#EEF4FF',
    icon: 'M4 20l4-1 9.5-9.5a2.1 2.1 0 0 0-3-3L5 16z',
  },
  {
    name: 'Improve an AI design',
    shortName: 'Improve an AI design',
    body: 'Take a concept from the portal and refine it for print.',
    tint: '#F3EEFF',
    icon: 'M12 3l2.2 5.1L19.5 10l-5.3 1.9L12 17l-2.2-5.1L4.5 10l5.3-1.9z',
  },
  {
    name: 'Fix or redraw my own file',
    shortName: 'Fix my own file',
    body: 'We clean up artwork you already have.',
    tint: '#E9FBF1',
    icon: 'M4 16l6-6 4 4 6-7M4 20h16',
  },
  {
    name: 'Help choosing a kit',
    shortName: 'Help choosing a kit',
    body: 'Not sure which style or size to order? Ask us.',
    tint: '#FFF4D6',
    icon: 'M9.2 9a3 3 0 1 1 4 2.8c-.8.3-1.2 1-1.2 1.9M12 17.5v.01',
  },
];

export const briefHints = ['For a 7-year-old', 'Bold outlines', 'Add a name', 'Team logo', 'Birthday gift'];

export const timings = ['No fixed date', 'Within 2 weeks', 'Within a month', 'For an event'];
export const quantities = ['Just 1', '2–11', '12–49', '50+'];
