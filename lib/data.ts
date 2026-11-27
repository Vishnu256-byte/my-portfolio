export type Project = {
  title: string
  number: string
  category: string
  description: string
  fullDescription: string
  tech: string[]
  features: string[]
  image: string
  github: string
  demo: string
}

export const portfolio = {
  name: 'Vishnu Natarajan',
  monogram: 'VN',
  title: 'Computer Science Engineering Student',
  subtitle: 'Aspiring Software Developer',
  degree: 'B.E. Computer Science and Engineering',
  college: 'SRM TRP Engineering College',
  studentId: '814724104172',
  graduationYear: '2028',
  location: 'Tamil Nadu, India',
  codingLevel: 'Intermediate',
  roles: ['Computer Science Engineering Student', 'Aspiring Software Developer'],
  bio: 'Computer Science and Engineering student at SRM TRP Engineering College, graduating in 2028. Passionate about software development, mobile application development, web technologies, and solving real-world problems through technology.',
  intro: 'I am a Computer Science and Engineering student at SRM TRP Engineering College, graduating in 2028. I am passionate about software development, mobile application development, web technologies, and solving real-world problems through technology.',
  email: 'vishnunatarajan2805@gmail.com',
  socials: {
    github: 'https://github.com/Vishnu256-byte',
    linkedin: 'https://www.linkedin.com/in/vishnu-natarajan-65917a32a/',
  },
  about: [
    {
      title: 'Academic Background',
      text: 'Currently pursuing B.E. in Computer Science and Engineering at SRM TRP Engineering College (Graduation: 2028), based in Tamil Nadu, India.',
    },
    {
      title: 'Interests & Focus',
      text: 'Passionate about software development, mobile application development, web technologies, and applying engineering to solve real-world problems.',
    },
    {
      title: 'Skills & Continuous Learning',
      text: 'Hands-on experience learning and working with Java, Python, C, Flutter, Dart, HTML, and CSS, constantly improving programming and problem-solving abilities.',
    },
  ],
  skills: [
    {
      category: 'Programming Languages',
      index: '01',
      items: ['Java', 'Python', 'C'],
    },
    {
      category: 'Mobile Development',
      index: '02',
      items: ['Flutter', 'Dart'],
    },
    {
      category: 'Web Development',
      index: '03',
      items: ['HTML', 'CSS'],
    },
  ],
  projects: [
    {
      title: 'Smart Queue Management System for Banks',
      number: '01',
      category: 'MOBILE APPLICATION · BANKING',
      description: 'A mobile-based banking queue management system designed to reduce physical waiting lines and improve customer experience.',
      fullDescription: 'A mobile-based banking queue management system designed to reduce physical waiting lines and improve customer experience. Enables customers to book digital tokens remotely, select specific bank branches and services, track their real-time queue position, and receive notifications to minimize overcrowding.',
      tech: ['Flutter', 'Dart', 'Firebase (Explored)'],
      features: [
        'Digital token booking',
        'Bank branch selection',
        'Banking service selection',
        'Real-time queue tracking',
        'Customer notifications',
        'Reduced waiting time and overcrowding',
      ],
      image: '/projects/smart-queue.svg',
      github: '',
      demo: '',
    },
    {
      title: 'Kerala Tourism Application – SIH 2025',
      number: '02',
      category: 'MOBILE CONCEPT · SIH 2025 (SIH25082)',
      description: 'A travel and tourism application concept developed around SIH 2025 problem statement SIH25082 covering all 14 districts of Kerala.',
      fullDescription: 'A travel and tourism application concept developed around the Smart India Hackathon (SIH) 2025 problem statement SIH25082. The concept focuses on providing comprehensive travel-related information for all 14 districts of Kerala, featuring tourist attractions, destinations, accommodations, and local culinary discoveries.',
      tech: ['Flutter', 'Python', 'Firebase'],
      features: [
        'District-wise tourist attractions across 14 districts',
        'Famous destinations and landmarks',
        'Hotel and accommodation information',
        'Local food and restaurant discovery',
        'Travel-related information management',
      ],
      image: '/projects/kerala-tourism.svg',
      github: '',
      demo: '',
    },
    {
      title: 'Canteen Queue Management System',
      number: '03',
      category: 'ACADEMIC PROJECT · CAMPUS',
      description: 'An academic project focused on addressing long queues and delays in college canteens during break times.',
      fullDescription: 'An academic project focused on addressing long queues and delays in college canteens during break times. Introduces digital queue management, token handling, food pre-ordering concepts, and live order status tracking to optimize campus canteen workflow.',
      tech: [], // Technology section kept uninvented/editable until confirmed
      features: [
        'Digital queue management',
        'Token management',
        'Food ordering concept',
        'Order status tracking',
        'Improved canteen workflow',
      ],
      image: '/projects/canteen-queue.svg',
      github: '',
      demo: '',
    },
  ] satisfies Project[],
  education: [
    {
      years: '2024 — 2028',
      school: 'SRM TRP Engineering College',
      degree: 'B.E. Computer Science and Engineering',
      detail: 'Expected Graduation: 2028 · Tamil Nadu, India. Pursuing core computer science engineering studies, algorithms, problem-solving, and practical application development.',
    },
  ],
  journey: [
    {
      year: '01',
      title: 'Academic Foundation',
      text: 'Pursuing B.E. Computer Science and Engineering at SRM TRP Engineering College, developing solid foundations in C, Java, and Python.',
    },
    {
      year: '02',
      title: 'Mobile & Web Tech',
      text: 'Exploring modern application development through Flutter, Dart, HTML, and CSS to turn ideas into functional, responsive software.',
    },
    {
      year: '03',
      title: 'Practical Concepts',
      text: 'Conceptualized Smart Queue systems for banks and college canteens, and formulated the Kerala Tourism concept for SIH 2025 (SIH25082).',
    },
    {
      year: '2028',
      title: 'Future Aspiration',
      text: 'Striving to continuously improve programming and problem-solving abilities, aspiring to build scalable, real-world software solutions.',
    },
  ],
} as const
