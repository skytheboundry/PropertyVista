import { collection, addDoc, getDocs, getDoc, doc, updateDoc, deleteDoc, query, where, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import type { Property, Service, Partner, JobOpening, NewProperty } from './types';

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
const propertiesCollection = collection(db, 'properties');

export async function addProperty(propertyData: NewProperty): Promise<string> {
  const docRef = await addDoc(propertiesCollection, {
      ...propertyData,
      // The form sends a FileList which we can't serialize, so we replace with placeholders.
      // In a real app, this would be an upload to a storage bucket.
      images: [
        'https://picsum.photos/800/600?random=22',
        'https://picsum.photos/800/600?random=23',
        'https://picsum.photos/800/600?random=24',
      ],
  });
  return docRef.id;
}


export async function getProperties(options?: { limit?: number; userId?: string }): Promise<Property[]> {
  try {
    let q = query(propertiesCollection);
    if(options?.userId) {
      q = query(propertiesCollection, where("userId", "==", options.userId));
    }
    
    const querySnapshot = await getDocs(q);
    const propertiesFromDb = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as Property));
    
    if (options?.limit) {
        return propertiesFromDb.slice(0, options.limit);
    }
    return propertiesFromDb;
  } catch (error) {
      console.error("Error fetching properties from Firestore: ", error);
      return [];
  }
}

export async function getPropertyById(id: string): Promise<Property | undefined> {
  try {
      const docRef = doc(db, 'properties', id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
          return { id: docSnap.id, ...docSnap.data() } as Property;
      } else {
        return undefined;
      }
  } catch (error) {
      console.error("Error fetching property by ID from Firestore: ", error);
      return undefined;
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

// --- Global Data Fetching ---

async function seedCollection(collectionName: string, data: any[]) {
    const collectionRef = collection(db, collectionName);
    const snapshot = await getDocs(collectionRef);
    if (snapshot.empty) {
        console.log(`Seeding '${collectionName}' collection...`);
        const batch = writeBatch(db);
        data.forEach(item => {
            const docRef = doc(collection(db, collectionName));
            batch.set(docRef, item);
        });
        await batch.commit();
        console.log(`Seeding for '${collectionName}' complete.`);
    }
}

export async function seedAllData() {
    await Promise.all([
        seedCollection('services', services),
        seedCollection('partners', partners),
        seedCollection('jobOpenings', jobOpenings),
    ]);
}

export async function getServices(): Promise<Service[]> {
    const querySnapshot = await getDocs(collection(db, 'services'));
    return querySnapshot.docs.map(doc => doc.data() as Service);
}

export async function getPartners(): Promise<Partner[]> {
    const querySnapshot = await getDocs(collection(db, 'partners'));
    return querySnapshot.docs.map(doc => doc.data() as Partner);
}

export async function getJobOpenings(): Promise<JobOpening[]> {
    const querySnapshot = await getDocs(collection(db, 'jobOpenings'));
    return querySnapshot.docs.map(doc => doc.data() as JobOpening);
}
