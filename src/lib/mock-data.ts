

import { ref, set, get, child, push, update, remove, query, orderByChild, equalTo, startAt, endAt, onValue } from 'firebase/database';
import { db } from './firebase';
import type { Property, Service, Partner, JobOpening, NewProperty, PropertyType, ServiceQuery, Inquiry, ChatMessage, Conversation, ConversationParticipant } from './types';
import { User } from '@/context/auth-context';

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

// --- Inquiries and Chat ---
export async function createInquiry(userId: string, propertyId: string, initialMessage: string): Promise<string> {
    const inquiriesRef = ref(db, 'inquiries');
    const newInquiryRef = push(inquiriesRef);
    const inquiryId = newInquiryRef.key!;
    
    const initialMessageRef = push(ref(db, `inquiries/${inquiryId}/messages`));
    const initialMessageId = initialMessageRef.key!;

    const newInquiry: Inquiry = {
        id: inquiryId,
        userId,
        propertyId,
        createdAt: Date.now(),
        messages: {
            [initialMessageId]: {
                id: initialMessageId,
                conversationId: inquiryId,
                senderId: userId,
                text: initialMessage,
                timestamp: Date.now(),
            }
        }
    };
    
    await set(newInquiryRef, newInquiry);
    
    return inquiryId;
}

export async function sendChatMessage(conversationId: string, senderId: string, text: string): Promise<string> {
    const messagesRef = ref(db, `conversations/${conversationId}/messages`);
    const newMessageRef = push(messagesRef);
    const messageId = newMessageRef.key!;
    
    const newMessage: ChatMessage = {
        id: messageId,
        conversationId,
        senderId,
        text,
        timestamp: Date.now(),
    };
    
    await set(newMessageRef, newMessage);

    // Also update the conversation's last message and timestamp
    const conversationRef = ref(db, `conversations/${conversationId}`);
    await update(conversationRef, {
        lastMessage: newMessage,
        updatedAt: Date.now(),
    });

    return messageId;
}

export function listenToChatMessages(conversationId: string, callback: (messages: ChatMessage[]) => void) {
    const messagesRef = ref(db, `conversations/${conversationId}/messages`);
    const messagesQuery = query(messagesRef, orderByChild('timestamp'));
    
    const unsubscribe = onValue(messagesQuery, (snapshot) => {
        if (snapshot.exists()) {
            const messagesData = snapshot.val();
            const messagesArray = Object.values(messagesData) as ChatMessage[];
            callback(messagesArray);
        } else {
            callback([]);
        }
    });

    return unsubscribe;
}

export async function getInquiry(userId: string, propertyId: string): Promise<Inquiry | null> {
    const inquiriesRef = ref(db, 'inquiries');
    const snapshot = await get(inquiriesRef);

    if (snapshot.exists()) {
        const inquiries = snapshot.val();
        const allInquiries = Object.values(inquiries) as Inquiry[];
        const existingInquiry = allInquiries.find(inq => inq.userId === userId && inq.propertyId === propertyId);
        return existingInquiry || null;
    }
    return null;
}

async function getUserById(userId: string): Promise<User | null> {
    try {
        const userSnapshot = await get(child(dbRef, `users/${userId}`));
        if (userSnapshot.exists()) {
            return userSnapshot.val() as User;
        }
        return null;
    } catch (error) {
        console.error("Error fetching user by ID from RTDB: ", error);
        return null;
    }
}


export async function getAllInquiries(): Promise<(Inquiry & { propertyTitle?: string; userName?: string, userInitials?: string })[]> {
    const inquiriesRef = ref(db, 'inquiries');
    const snapshot = await get(inquiriesRef);

    if (!snapshot.exists()) {
        return [];
    }

    const inquiriesData = snapshot.val();
    const inquiriesList = Object.values(inquiriesData) as Inquiry[];

    // Enrich inquiries with property and user details
    const enrichedInquiries = await Promise.all(
        inquiriesList.map(async (inquiry) => {
            const property = await getPropertyById(inquiry.propertyId);
            const user = await getUserById(inquiry.userId);
            const userName = user?.displayName || 'Unknown User';
            const userInitials = userName.split(' ').map(n => n[0]).join('');

            return {
                ...inquiry,
                propertyTitle: property?.title || 'Unknown Property',
                userName,
                userInitials
            };
        })
    );

    return enrichedInquiries.sort((a, b) => b.createdAt - a.createdAt);
}


// --- User-to-User Conversations ---

export async function getAllUsers(currentUserId: string): Promise<User[]> {
    const usersSnapshot = await get(child(dbRef, 'users'));
    if (!usersSnapshot.exists()) {
        return [];
    }
    const allUsers: User[] = Object.values(usersSnapshot.val());
    // Filter out the current user from the list
    return allUsers.filter(user => user.uid !== currentUserId);
}

export async function startOrGetConversation(user1: ConversationParticipant, user2: ConversationParticipant): Promise<string> {
    const participantIds = [user1.uid, user2.uid].sort();
    const conversationId = participantIds.join('-');

    const conversationRef = ref(db, `conversations/${conversationId}`);
    const snapshot = await get(conversationRef);

    if (!snapshot.exists()) {
        // Create a new conversation
        const newConversation: Conversation = {
            id: conversationId,
            participantIds,
            participants: [user1, user2],
            createdAt: Date.now(),
            updatedAt: Date.now(),
            lastMessage: null,
        };
        await set(conversationRef, newConversation);
    }

    return conversationId;
}

export async function getConversationById(conversationId: string): Promise<Conversation | null> {
    const conversationRef = ref(db, `conversations/${conversationId}`);
    const snapshot = await get(conversationRef);
    return snapshot.exists() ? snapshot.val() as Conversation : null;
}

export async function getUserConversations(userId: string): Promise<Conversation[]> {
    const conversationsRef = ref(db, 'conversations');
    const q = query(conversationsRef, orderByChild('updatedAt'));
    const snapshot = await get(q);

    if (!snapshot.exists()) {
        return [];
    }

    const allConversations: Conversation[] = Object.values(snapshot.val());
    
    // Filter conversations where the current user is a participant
    const userConversations = allConversations.filter(convo => 
        convo.participantIds.includes(userId)
    );

    // Sort by most recently updated
    return userConversations.reverse();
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
    const snapshot = await get(child(dbRef, 'partners'));
    return snapshot.exists() ? snapshot.val() : [];
}

export async function getJobOpenings(): Promise<JobOpening[]> {
    const snapshot = await get(child(dbRef, 'jobOpenings'));
    return snapshot.exists() ? snapshot.val() : [];
}
