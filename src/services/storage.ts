
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CampusItem, UserProfile } from '../types';
import { isSupabaseConfigured, supabase } from './supabase';

const ITEMS_KEY = 'campus_lost_found_items_v1';
const USERS_KEY = 'campus_lost_found_users_v1';
const SESSION_KEY = 'campus_lf_session';

type DemoUser = UserProfile & {
  password: string;
};

export const demoCredentials = {
  email: 'demo@ustp.edu.ph',
  password: 'demo123',
};

const seed: CampusItem[] = [
  {
    id: 'demo-1',
    title: 'Black Wallet',
    description:
      'Black leather wallet. It may have been left near the library entrance.',
    category: 'Wallet',
    location: 'Library',
    date_lost_found: new Date().toISOString().slice(0, 10),
    type: 'lost',
    status: 'open',
    image_url: null,
    user_id: 'demo-user',
    contact: 'Visit the Student Affairs Office',
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-2',
    title: 'Blue Water Bottle',
    description: 'Blue insulated bottle found on a classroom desk.',
    category: 'Personal item',
    location: 'Engineering Building',
    date_lost_found: new Date().toISOString().slice(0, 10),
    type: 'found',
    status: 'open',
    image_url: null,
    user_id: 'demo-user',
    contact: 'Message through the app',
    created_at: new Date().toISOString(),
  },
{
  id: 'demo-3',
  title: 'Student ID holder',
  description: 'Clear ID holder with a blue strap.',
  category: 'ID',
  location: 'Student Affairs Office',
  date_lost_found: new Date().toISOString().slice(0, 10),
  type: 'found',
  status: 'open',
  image_url: null,
  user_id: 'demo-user',
  contact: 'Student Affairs Office',
  created_at: new Date().toISOString(),
},
];

// LOCAL ITEM STORAGE

async function localItems(): Promise<CampusItem[]> {
  const raw = await AsyncStorage.getItem(ITEMS_KEY);

  if (!raw) {
    await AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(seed));
    return seed;
  }

  return JSON.parse(raw) as CampusItem[];
}

// GET ALL ITEMS

export async function getItems(): Promise<CampusItem[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data ?? []) as CampusItem[];
  }

  const items = await localItems();

  return items.sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
}

// CREATE ITEM REPORT

export async function createItem(
  input: Omit<CampusItem, 'id' | 'created_at' | 'status'>,
  imageUri?: string
): Promise<CampusItem> {
  let image_url: string | null = null;

  try {
    if (isSupabaseConfigured && supabase && imageUri) {
      console.log('STEP 1: Reading selected image...');

      const FileSystem = await import('expo-file-system/legacy');
      const { decode } = await import('base64-arraybuffer');

      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      console.log('STEP 2: Image read successfully. Size:', base64.length);

      if (!base64 || base64.length === 0) {
        throw new Error('Selected image is empty.');
      }

      const arrayBuffer = decode(base64);
      const path = `${input.user_id}/${Date.now()}.jpg`;

      console.log('STEP 3: Uploading image to Supabase...');

      const { error: uploadError } = await supabase.storage
        .from('item-photos')
        .upload(path, arrayBuffer, {
          contentType: 'image/jpeg',
          upsert: true,
        });

      if (uploadError) {
        console.log('IMAGE UPLOAD ERROR:', uploadError);
        throw uploadError;
      }

      console.log('STEP 4: Image uploaded successfully.');

      const { data } = supabase.storage
        .from('item-photos')
        .getPublicUrl(path);

      image_url = data.publicUrl;
    } else if (imageUri) {
      image_url = imageUri;
    }

    console.log('STEP 5: Saving item report...');

    const payload = {
      ...input,
      image_url,
      status: 'open' as const,
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('items')
        .insert(payload)
        .select()
        .single();

      if (error) throw error;

      console.log('STEP 6: Report saved successfully.');

      return data as CampusItem;
    }

    const items = await localItems();

    const item: CampusItem = {
      ...payload,
      id: `local-${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    await AsyncStorage.setItem(
      ITEMS_KEY,
      JSON.stringify([item, ...items])
    );

    return item;
  } catch (error) {
    console.log('CREATE ITEM FAILED:', error);
    throw error;
  }
}

// UPDATE ITEM STATUS

export async function updateItemStatus(
  id: string,
  status: CampusItem['status']
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('items')
      .update({ status })
      .eq('id', id);

    if (error) throw error;

    return;
  }

  const items = await localItems();

  const updatedItems = items.map(item =>
    item.id === id ? { ...item, status } : item
  );

  await AsyncStorage.setItem(
    ITEMS_KEY,
    JSON.stringify(updatedItems)
  );
}

// DEMO REGISTRATION

export async function demoRegister(
  name: string,
  email: string,
  password: string
): Promise<UserProfile> {
  const raw = await AsyncStorage.getItem(USERS_KEY);
  const users: DemoUser[] = raw ? JSON.parse(raw) : [];

  const existing = users.find(
    user => user.email.toLowerCase() === email.toLowerCase()
  );

  if (existing) {
    throw new Error('Email is already registered.');
  }

  const user: DemoUser = {
    id: `user-${Date.now()}`,
    name,
    email,
    password,
  };

  await AsyncStorage.setItem(
    USERS_KEY,
    JSON.stringify([...users, user])
  );

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}

// DEMO LOGIN

export async function demoLogin(
  email: string,
  password: string
): Promise<UserProfile> {
  const raw = await AsyncStorage.getItem(USERS_KEY);
  const users: DemoUser[] = raw ? JSON.parse(raw) : [];

  const user = users.find(
    account =>
      account.email.toLowerCase() === email.toLowerCase() &&
      account.password === password
  );

  if (!user) {
    throw new Error('Invalid email or password.');
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}

// GET CURRENT USER'S ITEMS

export async function getCurrentItemsForUser(
  userId: string
): Promise<CampusItem[]> {
  const items = await getItems();

  return items.filter(item => item.user_id === userId);
}

// DELETE ITEM REPORT

export async function deleteItem(
  id: string,
  userId: string
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('items')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
      .select('id');

    if (error) throw error;

    if (!data || data.length === 0) {
      throw new Error(
        'Could not delete report. Make sure you own this report and have delete permission.'
      );
    }

    return;
  }

  const items = await localItems();

  const updatedItems = items.filter(
    item => !(item.id === id && item.user_id === userId)
  );

  await AsyncStorage.setItem(
    ITEMS_KEY,
    JSON.stringify(updatedItems)
  );
}
