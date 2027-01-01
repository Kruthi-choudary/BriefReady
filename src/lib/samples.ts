export interface Sample {
  id: string;
  title: string;
  text: string;
}

export const SAMPLES: Sample[] = [
  {
    id: "coaching",
    title: "Coaching classes",
    text: `Hello, we run coaching classes and want a website before admissions open. Parents should see batch timings and other details. Maybe they can pay fees online also. Keep it simple but attractive.`,
  },
  {
    id: "boutique",
    title: "Clothing boutique",
    text: `Hi! We have a small clothing boutique and need a website. We want people to browse our collection and maybe place orders, not sure if we need full checkout yet. Need it to look premium, not cheap. My brother will send some photos soon. We want to launch around Diwali but that could shift. Budget is tight, we're a small shop.`,
  },
  {
    id: "consultant",
    title: "Solo consultant",
    text: `I need a simple one page website for my consulting business. Just an about section, my services, and a contact form. I'll write the text myself this week. No rush on the date, but would like it done before I start networking events next month. Keep the design professional, nothing flashy.`,
  },
];
