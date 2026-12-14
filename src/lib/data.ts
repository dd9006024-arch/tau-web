export type CeramicWork = {
  id: string;
  title: string;
  category: string;
  price: number | null;
  pricingMode: 'fixed' | 'inquiry';
  status: string;
  description: string;
  images: string[];
  dimensions: string | null;
  capacity: string | null;
  clay: string | null;
  kilnMonth: string | null;
  weather: string | null;
  wood: string | null;
  firingMethod: string | null;
  ashPattern: string | null;
  creatorNote: string | null;
};

export const works: CeramicWork[] = [];

export const photo = (id: string, width = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
