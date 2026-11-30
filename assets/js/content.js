/* =========================================================================
   Everything you are likely to edit: contact details, hero questions, projects.
   ========================================================================= */
window.TP = {
  email: 'hello@theprofessionals.studio',

  // Paste a full URL to show a link; an empty one stays hidden.
  social: { Facebook: '', Instagram: '', LinkedIn: '' },

  // Hero pendulum. label = the button, q = the question side, a = the reply, sub = the line under it.
  // \n marks where a line breaks on small screens, so each one sits as two even lines.
  needs: [
    { label: 'More sales', icon: 'growth',   q: 'Need more sales?',         a: 'Let’s follow\nthe customer.',    sub: 'One team, from the first ad\nto the final sale.',            tone: 'teal' },
    { label: 'A campaign', icon: 'campaign', q: 'Need a campaign?',         a: 'It starts with\na good script.', sub: 'We write it, shoot it,\nedit it and run it.',                tone: 'ivory' },
    { label: 'Better ads', icon: 'ads',      q: 'Ads not selling?',         a: 'Let’s find\nout why.',           sub: 'We test, read the numbers\nand scale what works.',           tone: 'steel' },
    { label: 'Content',    icon: 'content',  q: 'Feed gone quiet?',         a: 'Let’s get\nit talking.',         sub: 'We plan, post and schedule\nacross Meta and social media.',  tone: 'teal' },
    { label: 'A website',  icon: 'website',  q: 'Need a website?',          a: 'A door that’s\nalways open.',    sub: 'Fast, focused and ready\nfor customers at any hour.',        tone: 'ivory' },
    { label: 'Site care',  icon: 'care',     q: 'Site need looking after?', a: 'Launch day\nis day one.',        sub: 'We keep it quick, current\nand running, every month.',       tone: 'steel' },
    { label: 'Advice',     icon: 'advice',   q: 'Need a second opinion?',   a: 'Ask us\nanything.',              sub: 'Expect a straight answer,\nwhatever the question.',          tone: 'teal' }
  ],

  // Line icons, drawn on a 24 x 24 grid.
  icons: {
    growth: 'M3 18l6-7 4 4 8-10M21 5h-6M21 5v6',
    campaign: 'M3 10h18v10H3zM3 10l1-5 17-2 .3 3.6zM8 4.4l2 4.2M14 3.7l2 4.2',
    ads: 'M3 10v4h4l9 5V5l-9 5zM19.5 9.5a4 4 0 0 1 0 5',
    content: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4M8 15h3',
    website: 'M3 4h18v16H3zM3 9h18M6 6.5h.01M9 6.5h.01',
    care: 'M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5',
    advice: 'M4 5h16v11h-9l-5 4v-4H4z'
  },

  // The tags in the contact section.
  services: ['Ad campaign production', 'Meta & social ads', 'Content publishing', 'Website design & development', 'Website management', 'Growth consultancy'],

  categories: ['E-commerce', 'Portfolio', 'Playground'],

  // The first five are the featured ones. img = assets/work/<img>.webp
  projects: [
    { name: 'Zamzam Moshla Bari', cat: 0, img: 'zam-zam', tall: 1, url: 'https://zam-zam2.vercel.app/', text: 'A Bangla-first storefront for a family spice and grocery shop, with one-tap ordering.' },
    { name: 'Leviro', cat: 0, img: 'leviro', url: 'https://leviro.vercel.app/', text: 'A premium Panjabi label with an editorial, collection-first showcase.' },
    { name: 'Muaz · AI Portfolio', cat: 1, img: 'muaz-ai-portfolio', url: 'https://muaz-ai-portfolio.vercel.app/', text: 'Don’t read a portfolio, ask it. Visitors chat with an AI instead.' },
    { name: 'Asib Ratul', cat: 1, img: 'asib-ratul', tall: 1, url: 'https://asib-ratul.vercel.app/', text: 'Engineer, team lead and midfielder, tied into one confident story.' },
    { name: 'The Garage Tour', cat: 2, img: 'muazsgarage', url: 'https://muazsgarage.vercel.app/', text: 'A pixel-art tour of 20 legendary cars, hosted by a tiny mechanic.' },
    { name: 'Onno Golpo', cat: 0, img: 'onno-golpo', tall: 1, url: 'https://onno-golpo.vercel.app/', text: 'Home-style Bengali food from Khulna: menu, basket and table booking.' },
    { name: 'GM Nahid', cat: 1, img: 'nahidforyou', tall: 1, url: 'https://www.nahidforyou.online/', text: 'A cinematic personal site for an entrepreneur, told as a journey.' },
    { name: 'Meew Decor', cat: 0, img: 'meew-decorr', tall: 1, url: 'https://meew-decorr.vercel.app/', text: 'A calm home-décor shop from Dhaka, presented like a magazine.' },
    { name: 'Mohammad Muaz', cat: 1, img: 'mohammadmuaz-portfolio', tall: 1, url: 'https://mohammadmuaz-portfolio.vercel.app/', text: 'A playful, paper-toned portfolio with hand-drawn highlights.' },
    { name: 'Muaz OS', cat: 2, img: 'muaz-xp', url: 'https://muaz-xp.vercel.app/', text: 'A nostalgic desktop in the browser that doubles as a portfolio.' },
    { name: 'Imtiaz', cat: 1, img: 'imtiazz', tall: 1, url: 'https://imtiazz.vercel.app/', text: 'An illustrated avatar, a tech-stack explorer and bold orange on charcoal.' },
    { name: 'MD Morsadul Islam', cat: 1, img: 'morsad-portfolio', tall: 1, url: 'https://morsad-portfolio.vercel.app/', text: 'A sleek midnight portfolio for a student and tech innovator.' },
    { name: 'Muaz Wrapped It', cat: 2, img: 'muaz-wrapped-it', url: 'https://muaz-wrapped-it.vercel.app/', text: 'An AI assistant with a quiet, starry interface.' }
  ]
};
