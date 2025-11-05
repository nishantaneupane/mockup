// Product configurations with mockup boundaries
export interface MockupProduct {
  id: string;
  name: string;
  image: string;
  boundaries: {
    // Mockup area as percentage of canvas (0-1)
    x: number; // left position
    y: number; // top position
    width: number; // width
    height: number; // height
  };
  defaultScale: number;
  category: 'pillow' | 'tshirt' | 'mug' | 'poster' | 'bag';
}

export const mockupProducts: MockupProduct[] = [
  {
    id: 'cushion-square',
    name: 'Square Cushion',
    image: '/cushion.png',
    boundaries: {
      x: 0.15, // 15% from left
      y: 0.15, // 15% from top
      width: 0.7, // 70% of canvas width
      height: 0.7, // 70% of canvas height
    },
    defaultScale: 1,
    category: 'pillow'
  },
  {
    id: 'tshirt-front',
    name: 'T-Shirt Front',
    image: '/tshirt.png',
    boundaries: {
      x: 0.35, // Center chest area
      y: 0.25,
      width: 0.3,
      height: 0.4,
    },
    defaultScale: 0.8,
    category: 'tshirt'
  },
  {
    id: 'coffee-mug',
    name: 'Coffee Mug',
    image: '/mug.png',
    boundaries: {
      x: 0.25, // Curved surface area
      y: 0.3,
      width: 0.5,
      height: 0.4,
    },
    defaultScale: 0.6,
    category: 'mug'
  },
  {
    id: 'poster-frame',
    name: 'Framed Poster',
    image: '/poster.png',
    boundaries: {
      x: 0.1, // Full frame area minus margin
      y: 0.1,
      width: 0.8,
      height: 0.8,
    },
    defaultScale: 1,
    category: 'poster'
  },
  {
    id: 'tote-bag',
    name: 'Tote Bag',
    image: '/totebag.png',
    boundaries: {
      x: 0.3, // Center of bag
      y: 0.25,
      width: 0.4,
      height: 0.5,
    },
    defaultScale: 0.7,
    category: 'bag'
  }
];

export const getProductById = (id: string): MockupProduct | undefined => {
  return mockupProducts.find(product => product.id === id);
};

export const getProductsByCategory = (category: MockupProduct['category']): MockupProduct[] => {
  return mockupProducts.filter(product => product.category === category);
};