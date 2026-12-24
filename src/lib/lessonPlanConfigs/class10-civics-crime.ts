import type { LessonPlanDef } from '../multiplierTypes.ts';

export const CLASS10_CIVICS_CRIME: LessonPlanDef = {
  id: 'class10-civics-crime',
  title: 'Crime, Safety & the Justice System',
  subtitle: 'Understanding how India\'s criminal justice system works — from FIR to conviction — using real data.',
  accent: 'var(--crimson)',
  subject: 'political-science',
  class: 10,
  chapter: 'Chapter 8: Challenges to Democracy / Chapter 5: Popular Struggles and Movements (NCERT Political Science)',
  learningObjectives: [
    'Understand the scale and composition of crime in India using NCRB data',
    'Analyze the justice pipeline — from FIR to chargesheet to conviction — and identify where cases are lost',
    'Evaluate whether the criminal justice system treats all citizens equally, using data on crimes against women',
    'Discuss why data transparency matters for holding institutions accountable',
  ],
  charts: [
    {
      registryKey: 'crime/overview',
      teachingNote: 'Begin by establishing scale: India recorded 58.9 lakh crimes in 2024. Show the IPC/BNS vs SLL breakdown and the national trend. Ask students what surprises them — many expect violent crime to dominate, but theft is the largest single head.',
      discussionQuestions: [
        'Why might some states have higher crime rates but also higher development indicators?',
        'If a crime is not reported, does it still count? What does this mean for official crime statistics?',
      ],
    },
    {
      registryKey: 'crime/crimes-against-women',
      teachingNote: 'Connect to the textbook discussion on gender inequality and democratic challenges. Show that 4.42 lakh cases were registered in 2024, and that official surveys find most women who face violence never seek help, so the actual number is higher. Discuss why women may not report crimes.',
      discussionQuestions: [
        'What barriers prevent women from reporting crimes? Think of social, economic, and institutional reasons.',
        'Do you think stricter laws alone can reduce crimes against women? What else is needed?',
      ],
    },
    {
      registryKey: 'crime/justice',
      teachingNote: 'The justice funnel is the key visual. Show the two stages side by side: police filed 25.4 lakh chargesheets in 2024, while courts completed 15.8 lakh trials (8.5 lakh convictions) and 1.66 crore cases stayed pending. More than half the trials completed that year took over a year. Connect to the textbook concept of "rule of law" — if the system is slow and under-resourced, does the rule of law function in practice?',
      discussionQuestions: [
        'About one in four trials completed in 2024 took more than three years. What does that mean for victims and the accused?',
        'India has about 22 judges per million people. The Law Commission recommended 50. What are the consequences of this gap?',
      ],
    },
  ],
  wrapUpQuestions: [
    'Based on the data, would you say India\'s criminal justice system is working effectively? Give evidence.',
    'The textbook talks about "challenges to democracy." How is the justice gap a challenge to Indian democracy?',
    'If you were in charge, what single change would you make to improve the system? Use data to support your answer.',
  ],
  furtherReading: [
    { label: 'Crime & Safety Data Story', url: '/crime' },
    { label: 'Crime Explorer', url: '/crime/explore' },
    { label: 'Crime Methodology & Sources', url: '/crime/methodology' },
    { label: 'Cross-Domain Topic: Women in India', url: '/topics/women-in-india' },
  ],
};
