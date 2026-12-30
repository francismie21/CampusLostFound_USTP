import AsyncStorage from '@react-native-async-storage/async-storage';
import { CampusItem, ItemType, UserProfile } from '../types';
import { isSupabaseConfigured, supabase } from './supabase';

const ITEMS_KEY = 'campus_lost_found_items_v1';
const USERS_KEY = 'campus_lost_found_users_v1';
const seed: CampusItem[] = [
  { id: 'demo-1', title: 'Black Wallet', description: 'Black leather wallet. It may have been left near the library entrance.', category: 'Wallet', location: 'Library', date_lost_found: new Date().toISOString().slice(0,10), type: 'lost', status: 'open', image_url: null, user_id: 'demo-user', contact: 'Visit the Student Affairs Office', created_at: new Date().toISOString() },
  { id: 'demo-2', title: 'Blue Water Bottle', description: 'Blue insulated bottle found on a classroom desk.', category: 'Personal item', location: 'Engineering Building', date_lost_found: new Date().toISOString().slice(0,10), type: 'found', status: 'open', image_url: null, user_id: 'demo-user', contact: 'Message through the app', created_at: new Date().toISOString() },
  { id: 'demo-3', title: 'Student ID holder', description: 'Clear ID holder with a blue strap.', category: 'ID', location: 'Canteen', date_lost_found: new Date().toISOString().slice(0,10), type: 'found', status: 'open', image_url: null, user_id: 'demo-user', contact: 'Student Affairs Office', created_at: new Date().toISOString() }
];
async function localItems(): Promise<CampusItem[]> {
  const raw = await AsyncStorage.getItem(ITEMS_KEY);
  if (!raw) { await AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(seed)); return seed; }
  return JSON.parse(raw) as CampusItem[];
}
export async function getItems(): Promise<CampusItem[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('items').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as CampusItem[];
  }
  return (await localItems()).sort((a,b) => b.created_at.localeCompare(a.created_at));
}
export async function createItem(input: Omit<CampusItem, 'id'|'created_at'|'status'>, imageUri?: string): Promise<CampusItem> {
  let image_url: string | null = null;
  if (isSupabaseConfigured && supabase && imageUri) {
    const response = await fetch(imageUri); const blob = await response.blob();
    const path = `${input.user_id}/${Date.now()}.jpg`;
    const { error: uploadError } = await supabase.storage.from('item-photos').upload(path, blob, { contentType: 'image/jpeg', upsert: true });
    if (uploadError) throw uploadError;
    const { data } = supabase.storage.from('item-photos').getPublicUrl(path); image_url = data.publicUrl;
  } else if (imageUri) image_url = imageUri;
  const payload = { ...input, image_url, status: 'open' as const };
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('items').insert(payload).select().single();
    if (error) throw error; return data as CampusItem;
  }
  const items = await localItems();
  const item: CampusItem = { ...payload, id: `local-${Date.now()}`, created_at: new Date().toISOString() };
  await AsyncStorage.setItem(ITEMS_KEY, JSON.stringify([item, ...items])); return item;
}
export async function updateItemStatus(id: string, status: CampusItem['status']): Promise<void> {
  if (isSupabaseConfigured && supabase) { const { error } = await supabase.from('items').update({ status }).eq('id', id); if (error) throw error; return; }
  const items = await localItems(); await AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(items.map(i => i.id === id ? { ...i, status } : i)));
}
export async function demoRegister(name: string, email: string, password: string): Promise<UserProfile> {
  const users = JSON.parse((await AsyncStorage.getItem(USERS_KEY)) ?? '[]') as (UserProfile & { password: string })[];
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) throw new Error('An account with this email already exists.');
  const user = { id: `user-${Date.now()}`, name, email, password };
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify([...users, user])); return { id: user.id, name, email };
}
export async function demoLogin(email: string, password: string): Promise<UserProfile> {
  const users = JSON.parse((await AsyncStorage.getItem(USERS_KEY)) ?? '[]') as (UserProfile & { password: string })[];
  const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!found) throw new Error('Invalid email or password. Register first, or use demo@ustp.edu.ph / demo123.');
  return { id: found.id, name: found.name, email: found.email };
}
export async function getCurrentItemsForUser(userId: string): Promise<CampusItem[]> { return (await getItems()).filter(i => i.user_id === userId); }
export const demoCredentials = { email: 'demo@ustp.edu.ph', password: 'demo123' };
