import type { StoryKitDef } from '../multiplierTypes.ts';

export const CRIME_SAFETY: StoryKitDef = {
  id: 'crime-safety',
  title: "Crime & Safety: India's Justice Gap",
  subtitle: "From FIR to conviction — 59 lakh crimes, a 53% conviction rate, and a police force 22% understaffed.",
  accent: 'var(--crimson)',
  narrativeContext: `India recorded 58.9 lakh cognizable crimes in 2024 — one every 5 seconds. But the real story isn't the crime rate — it's what happens after. Police filed a chargesheet in 72.1% of the IPC/BNS cases they finished. Of the trials completed, 53.3% ended in conviction, and more than half had taken over a year. Meanwhile, roads kill 484 people daily — more than six times as many as are murdered — and cybercrime FIRs rose more than fourfold between 2017 and 2024, while about 3% of online fraud complaints filed from 2021 to 2025 became FIRs. This kit gives journalists the data foundation to tell the justice gap story.`,
  charts: [
    {
      registryKey: 'crime/overview',
      caption: 'Total cognizable crimes trend 2014-2024 split by IPC/BNS and SLL. Crime rate in 2024: 419 per lakh population, down from 448 in 2023. The BNS replaced the IPC in July 2024, so some crime types cannot be compared across the two years.',
    },
    {
      registryKey: 'crime/crimes-against-women',
      caption: '4.42 lakh crimes against women in 2024. Cruelty by husband (27.2%) and assault, harassment and stalking (19.0%) lead. Wide state variation — high-reporting states aren\'t necessarily less safe.',
    },
    {
      registryKey: 'crime/road-accidents',
      caption: '1.77 lakh road deaths in 2024, or 12.6 for every lakh people. Over-speeding was recorded in 71% of accidents.',
    },
    {
      registryKey: 'crime/justice',
      caption: 'The justice pipeline in 2024: police completed 35.2L investigations (25.4L chargesheeted); courts completed 15.8L trials (8.5L convictions) while 1.66Cr cases stayed pending. India has about 22 judges per million people; the Law Commission recommended 50.',
    },
    {
      registryKey: 'crime/police',
      caption: 'India has 155 police per lakh people, against 197 sanctioned. Women make up 12.6% of the force.',
    },
  ],
  suggestedAngles: [
    "The long wait: 36% of pending cases are over three years old. How India's pendency crisis means justice delayed is justice denied — profile a specific state's court backlog.",
    "Kerala paradox: the state with the highest crime rate also files chargesheets in 97.7% of the cases its police finish. How much of a high rate is better registration?",
    "Roads vs violence: road accidents kill more Indians than murder, kidnapping, and robbery combined. Why isn't this treated as a public safety crisis?",
    "The cybercrime reporting gap: 65.9 lakh online fraud complaints from 2021 to 2025, but only 1.96 lakh FIRs. What happened to the other 97%?",
    "Women in policing: women are 12.6% of the force. Does that affect reporting of crimes against women?",
  ],
  dataSources: ['NCRB "Crime in India" 2024', 'MoRTH Road Accidents in India 2024', 'BPRD Data on Police Organisations (as on 01.01.2024)', 'I4C Cybercrime Portal', 'World Bank'],
  lastUpdated: '2026-12',
};
