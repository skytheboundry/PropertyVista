

import { ref, set, get, child, push, update, remove, query, orderByChild, equalTo, startAt, endAt, onValue, limitToFirst, limitToLast, startAfter } from 'firebase/database';
import { db } from './firebase';
import type { Property, Service, Partner, JobOpening, NewProperty, PropertyType, ServiceQuery, Inquiry, ChatMessage, Conversation, ConversationParticipant, ConversationType, User } from './types';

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
    const propertiesRef = ref(db, 'properties');
    // Start with a basic query
    let propertiesQuery = query(propertiesRef);

    // Unlike Firestore, Realtime Database can only order by one child key at a time.
    // For complex filtering, it's often better to fetch a broader set of data
    // and filter on the client, or structure data to allow for Firebase-side filtering.
    // For this app, we'll continue with client-side filtering as the dataset is small.
    // In a production app with a large dataset, a more advanced data structure or
    // a different database like Firestore would be recommended for complex queries.

    const propertiesSnapshot = await get(propertiesQuery);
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

    return properties.sort((a,b) => b.price - a.price); // Example sort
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
export async function addServiceQuery(queryData: Omit<ServiceQuery, 'createdAt' | 'userId' | 'id'> & { userId: string }): Promise<string> {
  const queriesRef = ref(db, 'serviceQueries');
  const newQueryRef = push(queriesRef);
  const newQueryData: ServiceQuery = {
    ...queryData,
    id: newQueryRef.key!,
    createdAt: new Date().toISOString(),
  };
  await set(newQueryRef, newQueryData);
  return newQueryRef.key!;
}

export async function getServiceQueries(filters?: { userId: string }): Promise<ServiceQuery[]> {
    const queriesRef = ref(db, 'serviceQueries');
    const snapshot = await get(queriesRef);
    if (!snapshot.exists()) {
        return [];
    }
    let queriesData: ServiceQuery[] = Object.values(snapshot.val());

    if(filters?.userId) {
        queriesData = queriesData.filter(q => q.userId === filters.userId);
    }
    
    // Sort by createdAt descending (most recent first)
    return queriesData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}


export async function getServiceQueriesCount(): Promise<number> {
    const snapshot = await get(child(dbRef, 'serviceQueries'));
    if (snapshot.exists()) {
        return Object.keys(snapshot.val()).length;
    }
    return 0;
}


// --- Chat & Conversations ---

export async function getAdminUser(): Promise<User | null> {
    try {
        const usersRef = ref(db, 'users');
        const snapshot = await get(usersRef);
        if (snapshot.exists()) {
            const usersData = snapshot.val();
            for (const uid in usersData) {
                if (usersData[uid].role === 'admin') {
                    return { ...usersData[uid], uid };
                }
            }
        }
        return null;
    } catch (error) {
        console.error("Error fetching admin user:", error);
        return null;
    }
}

export async function getUserById(userId: string): Promise<User | null> {
    try {
        const userSnapshot = await get(child(dbRef, `users/${userId}`));
        if (userSnapshot.exists()) {
            return { ...userSnapshot.val(), uid: userId } as User;
        }
        return null;
    } catch (error) {
        console.error("Error fetching user by ID from RTDB: ", error);
        return null;
    }
}

export async function getUsers(): Promise<User[]> {
    try {
        const usersRef = ref(db, 'users');
        const snapshot = await get(usersRef);
        if (snapshot.exists()) {
            const usersData = snapshot.val();
            return Object.keys(usersData).map(uid => ({ ...usersData[uid], uid }));
        }
        return [];
    } catch (error) {
        console.error("Error fetching users:", error);
        return [];
    }
}


export async function getTotalUsersCount(): Promise<number> {
    const usersRef = ref(db, 'users');
    const snapshot = await get(usersRef);
    if (snapshot.exists()) {
        const users = snapshot.val();
        const userCount = Object.values(users).filter((user: any) => user.role === 'user').length;
        return userCount;
    }
    return 0;
}

export async function getOpenSupportTicketsCount(): Promise<number> {
    const conversationsRef = ref(db, 'conversations');
    const snapshot = await get(conversationsRef);
    if (snapshot.exists()) {
        const allConvos: Conversation[] = Object.values(snapshot.val());
        const supportConvos = allConvos.filter(c => c.type === 'support' && c.lastMessage);
        return supportConvos.length;
    }
    return 0;
}

async function createConversation(conversationId: string, user1: ConversationParticipant, user2: ConversationParticipant, type: ConversationType, propertyId?: string, title?: string) {
    const conversationRef = ref(db, `conversations/${conversationId}`);
    const property = propertyId ? await getPropertyById(propertyId) : null;
    let conversationTitle = title;
    if(!conversationTitle) {
      conversationTitle = property?.title || (type === 'support' ? 'Customer Support' : 'New Conversation');
    }
    
    const newConversation: Conversation = {
        id: conversationId,
        participantIds: [user1.uid, user2.uid].sort(),
        participants: [user1, user2],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        lastMessage: null,
        propertyId: propertyId || null,
        propertyTitle: conversationTitle,
        type: type,
        messages: {}
    };
    await set(conversationRef, newConversation);
}

export async function startOrGetConversation(user1: ConversationParticipant, user2: ConversationParticipant, propertyId: string): Promise<string> {
    const participantIds = [user1.uid, user2.uid].sort();
    const conversationId = `${participantIds[0]}-${participantIds[1]}-${propertyId}`;
    const conversationRef = ref(db, `conversations/${conversationId}`);
    const snapshot = await get(conversationRef);

    if (!snapshot.exists()) {
        await createConversation(conversationId, user1, user2, 'inquiry', propertyId);
    }
    return conversationId;
}

export async function startSupportConversation(user: ConversationParticipant, admin: ConversationParticipant): Promise<string> {
    const participantIds = [user.uid, admin.uid].sort();
    const conversationId = `support-${participantIds[0]}-${participantIds[1]}`;
    const conversationRef = ref(db, `conversations/${conversationId}`);
    const snapshot = await get(conversationRef);

    if (!snapshot.exists()) {
        await createConversation(conversationId, user, admin, 'support');
    }
    return conversationId;
}

export async function startOrGetSupportConversation(user: ConversationParticipant, admin: ConversationParticipant, title: string): Promise<string> {
    const participantIds = [user.uid, admin.uid].sort();
    const conversationId = `support-${participantIds[0]}-${participantIds[1]}`;
    const conversationRef = ref(db, `conversations/${conversationId}`);
    const snapshot = await get(conversationRef);

    if (!snapshot.exists()) {
        await createConversation(conversationId, user, admin, 'support', undefined, title);
    }
    return conversationId;
}



export async function sendChatMessage(conversationId: string, senderId: string, text: string): Promise<string> {
    const conversationRef = ref(db, `conversations/${conversationId}`);
    const messagesRef = child(conversationRef, 'messages');
    const newMessageRef = push(messagesRef);
    const messageId = newMessageRef.key!;
    
    const newMessage: ChatMessage = {
        id: messageId,
        conversationId,
        senderId,
        text,
        timestamp: Date.now(),
        read: false,
    };

    const updates: { [key: string]: any } = {};
    updates[`conversations/${conversationId}/messages/${messageId}`] = newMessage;
    updates[`conversations/${conversationId}/lastMessage`] = newMessage;
    updates[`conversations/${conversationId}/updatedAt`] = Date.now();
    
    await update(ref(db), updates);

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

export async function markMessagesAsRead(conversationId: string, userId: string) {
    const messagesRef = ref(db, `conversations/${conversationId}/messages`);
    const snapshot = await get(messagesRef);

    if (snapshot.exists()) {
        const updates: { [key: string]: any } = {};
        const messages = snapshot.val();
        for (const messageId in messages) {
            const message = messages[messageId];
            if (message.senderId !== userId && !message.read) {
                updates[`${messageId}/read`] = true;
            }
        }
        if (Object.keys(updates).length > 0) {
            await update(messagesRef, updates);
        }
    }
}


export async function getConversationForProperty(userId: string, agentId: string, propertyId: string): Promise<Conversation | null> {
    const participantIds = [userId, agentId].sort();
    const conversationId = `${participantIds[0]}-${participantIds[1]}-${propertyId}`;
    const conversationRef = ref(db, `conversations/${conversationId}`);
    const snapshot = await get(conversationRef);
    return snapshot.exists() ? snapshot.val() as Conversation : null;
}

export async function getConversationById(conversationId: string): Promise<Conversation | null> {
    const conversationRef = ref(db, `conversations/${conversationId}`);
    const snapshot = await get(conversationRef);
    return snapshot.exists() ? snapshot.val() as Conversation : null;
}

export async function getUserConversations(userId: string): Promise<Conversation[]> {
    const conversationsRef = ref(db, 'conversations');
    const snapshot = await get(conversationsRef);

    if (!snapshot.exists()) {
        return [];
    }

    const allConversations: Conversation[] = Object.values(snapshot.val());
    
    // Filter conversations where the current user is a participant
    const userConversations = allConversations.filter(convo => 
        convo.participantIds.includes(userId)
    );
    
    // Sort by most recently updated
    return userConversations.sort((a, b) => b.updatedAt - a.updatedAt);
}

export function listenToUserConversations(userId: string, callback: (conversations: Conversation[]) => void) {
    const conversationsRef = ref(db, 'conversations');
    
    const unsubscribe = onValue(conversationsRef, (snapshot) => {
        if (snapshot.exists()) {
            const allConversationsData = snapshot.val();
            if (allConversationsData) {
                const allConversations: Conversation[] = Object.values(allConversationsData);
                const userConversations = allConversations
                    .filter(convo => convo && convo.participantIds && convo.participantIds.includes(userId))
                    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
                callback(userConversations);
            } else {
                 callback([]);
            }
        } else {
            callback([]);
        }
    });

    return unsubscribe;
}

export function listenToSupportConversations(callback: (conversations: Conversation[]) => void) {
    const conversationsRef = ref(db, 'conversations');
    
    const unsubscribe = onValue(conversationsRef, (snapshot) => {
        if (!snapshot.exists()) {
            callback([]);
            return;
        }
        
        const allConvosData = snapshot.val();
        if (!allConvosData) {
            callback([]);
            return;
        }

        const convosArray: Conversation[] = Object.values(allConvosData);
        
        const supportConvos = convosArray.filter(c => c && c.type === 'support');

        const sanitizedConvos = supportConvos.map(convo => ({
            ...convo,
            messages: convo.messages || {}
        })).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

        callback(sanitizedConvos);
    });

    return unsubscribe;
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

    

    




