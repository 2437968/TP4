export type Rum = {
  id: string;
  name: string;
  brand: string;
  type: 'Blanc' | 'Ambré' | 'Épicé' | 'Vieux' | 'Arrangé' | 'Autre';
  country: string;
  age?: number;
  volume: number;
  quantity: number;
  price: number;
  rating: number;
  notes?: string;
  purchaseLatitude?: number;
  purchaseLongitude?: number;
  updatedAt: number;
};

export type RumInput = Omit<Rum, 'id' | 'updatedAt'>;
