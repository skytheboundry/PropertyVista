
import { ref, set, get, child, push, update, remove, query, orderByChild, equalTo, startAt, endAt } from 'firebase/database';
import { db } from './firebase';
import type { Property, Service, Partner, JobOpening, NewProperty, PropertyType, ServiceQuery } from './types';

// --- Data for Seeding ---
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


// --- Properties ---
const dbRef = ref(db);

export async function addProperty(propertyData: NewProperty): Promise<string> {
    const propertiesRef = ref(db, 'properties');
    const newPropertyRef = push(propertiesRef);
    const newPropertyData = {
        ...propertyData,
        id: newPropertyRef.key,
        // The images are now passed directly from the form as data URLs
    };
    await set(newPropertyRef, newPropertyData);
    return newPropertyRef.key!;
}

export async function getProperties(filters?: {
  location?: string;
  propertyType?: PropertyType | 'All';
  priceRange?: string;
  userId?: string;
  limit?: number;
  page?: number;
}): Promise<Property[]> {
  try {
    const propertiesSnapshot = await get(child(dbRef, 'properties'));
    if (!propertiesSnapshot.exists()) {
      return [];
    }

    let properties: Property[] = Object.values(propertiesSnapshot.val());

    // Apply filters
    if (filters) {
      if (filters.userId) {
        properties = properties.filter(p => p.userId === filters.userId);
      }
      if (filters.location && filters.location.trim() !== '') {
        const loc = filters.location.toLowerCase();
        properties = properties.filter(p =>
          (p.address && p.address.toLowerCase().includes(loc)) ||
          (p.city && p.city.toLowerCase().includes(loc))
        );
      }
      if (filters.propertyType && filters.propertyType !== 'All') {
        properties = properties.filter(p => p.propertyType === filters.propertyType);
      }
      if (filters.priceRange && filters.priceRange !== 'All') {
        const [minStr, maxStr] = filters.priceRange.split('-');
        const min = Number(minStr);
        const max = maxStr ? Number(maxStr) : Infinity;
        
        properties = properties.filter(p => {
          if (isFinite(max)) {
            return p.price >= min && p.price <= max;
          }
          return p.price >= min;
        });
      }
      if (filters.limit && filters.page) {
        const startIndex = (filters.page - 1) * filters.limit;
        const endIndex = startIndex + filters.limit;
        properties = properties.slice(startIndex, endIndex);
      } else if (filters.limit) {
        properties = properties.slice(0, filters.limit);
      }
    }

    return properties;
  } catch (error) {
    console.error("Error fetching properties from RTDB: ", error);
    return [];
  }
}

export async function getPropertyById(id: string): Promise<Property | undefined> {
  try {
      const propertySnapshot = await get(child(dbRef, `properties/${id}`));
      if (propertySnapshot.exists()) {
          return propertySnapshot.val() as Property;
      }
      return undefined;
  } catch (error) {
      console.error("Error fetching property by ID from RTDB: ", error);
      return undefined;
  }
}

export async function updateProperty(id: string, updates: Partial<NewProperty>): Promise<void> {
    const propertyRef = ref(db, `properties/${id}`);
    await update(propertyRef, updates);
}

export async function deleteProperty(id: string): Promise<void> {
    const propertyRef = ref(db, `properties/${id}`);
    await remove(propertyRef);
}

// --- Service Queries ---
export async function addServiceQuery(queryData: Omit<ServiceQuery, 'createdAt' | 'userId'> & { userId: string }): Promise<string> {
  const queriesRef = ref(db, 'serviceQueries');
  const newQueryRef = push(queriesRef);
  const newQueryData: ServiceQuery = {
    ...queryData,
    createdAt: new Date().toISOString(),
  };
  await set(newQueryRef, newQueryData);
  return newQueryRef.key!;
}


// --- Global Data Fetching ---

async function seedCollection(collectionName: string, data: any[]) {
    const collectionRef = ref(db, collectionName);
    const snapshot = await get(collectionRef);
    if (!snapshot.exists()) {
        console.log(`Seeding '${collectionName}' collection...`);
        const updates: { [key: string]: any } = {};
        data.forEach((item, index) => {
            updates[`/${collectionName}/${index}`] = item;
        });
        await set(ref(db), updates);
        console.log(`Seeding for '${collectionName}' complete.`);
    }
}

export async function seedAllData() {
    try {
        await Promise.all([
            seedData('services', services),
            seedData('partners', partners),
            seedData('jobOpenings', jobOpenings),
        ]);
    } catch(e) {
        console.error('Error seeding data', e);
    }
}

async function seedData(path: string, data: any[]) {
    const dataRef = ref(db, path);
    const snapshot = await get(dataRef);
    if (!snapshot.exists()) {
        console.log(`Seeding '${path}'...`);
        await set(dataRef, data);
        console.log(`Seeding for '${path}' complete.`);
    }
}

export async function getServices(): Promise<Service[]> {
    const snapshot = await get(child(dbRef, 'services'));
    return snapshot.exists() ? snapshot.val() : [];
}

export async function getPartners(): Promise<Partner[]> {
    const snapshot = await get(child(db_ref, 'partners'));
    return snapshot.exists() ? snapshot.val() : [];
}

export async function getJobOpenings(): Promise<JobOpening[]> {
    const snapshot = await get(child(dbRef, 'jobOpenings'));
    return snapshot.exists() ? snapshot.val() : [];
}
