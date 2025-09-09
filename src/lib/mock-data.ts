import { collection, addDoc, getDocs, getDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { Property, Service, Partner, JobOpening, NewProperty } from './types';

const properties: Property[] = [
  {
    id: '1',
    title: 'Modern Downtown Loft',
    price: 1200000,
    address: '123 Main St, Metro City',
    city: 'Metro City',
    bedrooms: 2,
    bathrooms: 2,
    area: 1500,
    type: 'Apartment',
    listingType: 'Sale',
    images: [
      'https://picsum.photos/800/600?random=1',
      'https://picsum.photos/800/600?random=2',
      'https://picsum.photos/800/600?random=3',
    ],
    description:
      'Stunning modern loft in the heart of the city. Features an open floor plan, high ceilings, and breathtaking city views. Fully renovated with high-end finishes and smart home technology.',
    keyFeatures: ['Open floor plan', 'City views', 'Smart home'],
  },
  {
    id: '2',
    title: 'Cozy Suburban House',
    price: 3500,
    address: '456 Oak Ave, Suburbia',
    city: 'Suburbia',
    bedrooms: 4,
    bathrooms: 3,
    area: 2400,
    type: 'House',
    listingType: 'Rent',
    images: [
      'https://picsum.photos/800/600?random=4',
      'https://picsum.photos/800/600?random=5',
      'https://picsum.photos/800/600?random=6',
    ],
    description:
      'Charming family home in a quiet, friendly neighborhood. This spacious house features a large backyard with a patio, a newly remodeled kitchen, and a cozy fireplace in the living room.',
    keyFeatures: ['Large backyard', 'Remodeled kitchen', 'Fireplace'],
  },
  {
    id: '3',
    title: 'Luxury Beachfront Condo',
    price: 2500000,
    address: '789 Ocean Blvd, Vista Beach',
    city: 'Vista Beach',
    bedrooms: 3,
    bathrooms: 3,
    area: 2000,
    type: 'Condo',
    listingType: 'Sale',
    images: [
      'https://picsum.photos/800/600?random=7',
      'https://picsum.photos/800/600?random=8',
      'https://picsum.photos/800/600?random=9',
    ],
    description:
      'Experience luxury living with panoramic ocean views. This exquisite condo offers direct beach access, a private balcony, and access to five-star amenities including a pool and fitness center.',
    keyFeatures: ['Ocean views', 'Direct beach access', 'Luxury amenities'],
  },
  {
    id: '4',
    title: 'Spacious Family Residence',
    price: 890000,
    address: '101 Pine Ln, Greenfield',
    city: 'Greenfield',
    bedrooms: 5,
    bathrooms: 4,
    area: 3200,
    type: 'House',
    listingType: 'Sale',
    images: [
      'https://picsum.photos/800/600?random=10',
      'https://picsum.photos/800/600?random=11',
      'https://picsum.photos/800/600?random=12',
    ],
    description:
      'An ideal home for a large family, located in a top-rated school district. Boasts a three-car garage, a finished basement with a game room, and a gourmet kitchen perfect for entertaining.',
    keyFeatures: ['Top school district', 'Three-car garage', 'Gourmet kitchen'],
  },
  {
    id: '5',
    title: 'Chic Urban Apartment',
    price: 4500,
    address: '212 River St, Central City',
    city: 'Central City',
    bedrooms: 1,
    bathrooms: 1,
    area: 900,
    type: 'Apartment',
    listingType: 'Rent',
    images: [
      'https://picsum.photos/800/600?random=13',
      'https://picsum.photos/800/600?random=14',
      'https://picsum.photos/800/600?random=15',
    ],
    description:
      'A stylish and contemporary apartment perfect for a young professional. Located in a vibrant area with cafes and shops, this unit features hardwood floors and a modern, minimalist design.',
    keyFeatures: ['Hardwood floors', 'Vibrant location', 'Minimalist design'],
  },
  {
    id: '6',
    title: 'Modern Glass-Wall Condo',
    price: 1800000,
    address: '333 Sky Tower, Metro City',
    city: 'Metro City',
    bedrooms: 2,
    bathrooms: 2,
    area: 1700,
    type: 'Condo',
    listingType: 'Sale',
    images: [
      'https://picsum.photos/800/600?random=16',
      'https://picsum.photos/800/600?random=17',
      'https://picsum.photos/800/600?random=18',
    ],
    description:
      'Live in the sky in this stunning condo with floor-to-ceiling glass walls. Enjoy unparalleled 270-degree views of the city skyline. Building includes a rooftop pool and private cinema.',
    keyFeatures: ['Floor-to-ceiling windows', 'Skyline views', 'Rooftop pool'],
  },
];

const services: Service[] = [
    {
      title: 'Mortgage Services',
      description: 'We help you find the best mortgage rates to finance your new home.',
      icon: 'PiggyBank',
    },
    {
      title: 'Home Insurance',
      description: 'Protect your investment with our comprehensive home insurance plans.',
      icon: 'ShieldCheck',
    },
    {
      title: 'Title Insurance',
      description: 'Ensure your ownership is clear of any claims with our title insurance.',
      icon: 'FileCheck',
    },
    {
      title: '24/7 Support',
      description: 'Our team is always available to assist you with any inquiries.',
      icon: 'Headset',
    },
];

const partners: Partner[] = [
    {
      title: 'Partnered Companies',
      description: 'We collaborate with leading construction and development firms to deliver excellence.',
      icon: 'Building2',
    },
    {
      title: 'Consulting Engineers',
      description: 'Our network of experienced civil engineers ensures structural integrity and innovative design.',
      icon: 'HardHat',
    },
    {
      title: 'Legal Experts',
      description: 'We work with top-tier lawyers to navigate the complexities of real estate and development law.',
      icon: 'Scale',
    },
];

const jobOpenings: JobOpening[] = [
    {
      title: 'Civil Engineers',
      description: 'Join our team of innovative engineers to design and oversee cutting-edge development projects.',
      icon: 'HardHat',
    },
    {
      title: 'Builders & Construction Crew',
      description: 'We are looking for skilled builders and construction workers to bring our architectural visions to life.',
      icon: 'Construction',
    },
    {
      title: 'Materials Procurement',
      description: 'Seeking specialists to manage the sourcing and supply of high-quality materials for our projects.',
      icon: 'Wrench',
    },
];

const propertiesCollection = collection(db, 'properties');

export async function addProperty(propertyData: NewProperty): Promise<string> {
  // In a real app, you would handle image uploads to Firebase Storage first
  // and then save the URLs in the document.
  const docRef = await addDoc(propertiesCollection, {
      ...propertyData,
      images: [
        'https://picsum.photos/800/600?random=19',
        'https://picsum.photos/800/600?random=20',
        'https://picsum.photos/800/600?random=21',
      ], // Placeholder images
  });
  return docRef.id;
}


export async function getProperties(options?: { limit?: number }): Promise<Property[]> {
  try {
    const querySnapshot = await getDocs(propertiesCollection);
    const propertiesFromDb = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as Property));

    // For now, combining mock data with DB data.
    // In a real app, you'd likely only use the database.
    const combinedProperties = [...properties, ...propertiesFromDb];
    
    if (options?.limit) {
        return combinedProperties.slice(0, options.limit);
    }
    return combinedProperties;
  } catch (error) {
      console.error("Error fetching properties from Firestore: ", error);
      // Fallback to mock data if Firestore fails
      if (options?.limit) {
          return properties.slice(0, options.limit);
      }
      return properties;
  }
}

export async function getPropertyById(id: string): Promise<Property | undefined> {
  try {
      const docRef = doc(db, 'properties', id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
          return { id: docSnap.id, ...docSnap.data() } as Property;
      } else {
          // Fallback to mock data if not in DB
          return properties.find((p) => p.id === id);
      }
  } catch (error) {
      console.error("Error fetching property by ID from Firestore: ", error);
      return properties.find((p) => p.id === id);
  }
}

export async function updateProperty(id: string, updates: Partial<NewProperty>): Promise<void> {
    const docRef = doc(db, 'properties', id);
    await updateDoc(docRef, updates);
}

export async function deleteProperty(id: string): Promise<void> {
    const docRef = doc(db, 'properties', id);
    await deleteDoc(docRef);
}


export async function getServices(): Promise<Service[]> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));
  return services;
}

export async function getPartners(): Promise<Partner[]> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    return partners;
}

export async function getJobOpenings(): Promise<JobOpening[]> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    return jobOpenings;
}
