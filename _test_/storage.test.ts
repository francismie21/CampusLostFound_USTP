
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('../src/services/supabase', () => ({
  isSupabaseConfigured: false,
  supabase: null,
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getItems,
  createItem,
  updateItemStatus,
  demoRegister,
  demoLogin,
  getCurrentItemsForUser,
} from '../src/services/storage';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('Campus Lost & Found Storage Tests', () => {
  test('should retrieve the initial demo items', async () => {
    const items = await getItems();

    expect(items.length).toBeGreaterThan(0);
    expect(items[0]).toHaveProperty('title');
  });

  test('should create a new lost item', async () => {
    const item = await createItem({
      title: 'Lost Student ID',
      description: 'Lost my student ID near the library.',
      category: 'ID',
      location: 'Library',
      date_lost_found: '2026-12-30',
      type: 'lost',
      user_id: 'user-1',
      contact: '09123456789',
    });

    expect(item.title).toBe('Lost Student ID');
    expect(item.type).toBe('lost');
    expect(item.status).toBe('open');
  });

  test('should update an item status', async () => {
    const item = await createItem({
      title: 'Black Wallet',
      description: 'Black leather wallet.',
      category: 'Wallet',
      location: 'Library',
      date_lost_found: '2026-12-30',
      type: 'lost',
      user_id: 'user-1',
      contact: '09123456789',
    });

    await updateItemStatus(item.id, 'claimed');

    const items = await getItems();
    const updatedItem = items.find(i => i.id === item.id);

    expect(updatedItem?.status).toBe('claimed');
  });

  test('should register a new user', async () => {
    const user = await demoRegister(
      'Student One',
      'student@ustp.edu.ph',
      'password123'
    );

    expect(user.name).toBe('Student One');
    expect(user.email).toBe('student@ustp.edu.ph');
  });

  test('should successfully login a registered user', async () => {
    await demoRegister(
      'Student One',
      'student@ustp.edu.ph',
      'password123'
    );

    const user = await demoLogin(
      'student@ustp.edu.ph',
      'password123'
    );

    expect(user.name).toBe('Student One');
  });

  test('should reject duplicate email registration', async () => {
    await demoRegister(
      'Student One',
      'student@ustp.edu.ph',
      'password123'
    );

    await expect(
      demoRegister(
        'Student Two',
        'STUDENT@USTP.EDU.PH',
        'password456'
      )
    ).rejects.toThrow('An account with this email already exists.');
  });

  test('should reject incorrect login credentials', async () => {
    await expect(
      demoLogin('wrong@ustp.edu.ph', 'wrongpassword')
    ).rejects.toThrow('Invalid email or password.');
  });

  test('should retrieve reports belonging to a specific user', async () => {
    await createItem({
      title: 'Lost ID',
      description: 'Student ID',
      category: 'ID',
      location: 'Library',
      date_lost_found: '2026-12-30',
      type: 'lost',
      user_id: 'user-1',
      contact: '09123456789',
    });

    const items = await getCurrentItemsForUser('user-1');

    expect(items.length).toBe(1);
    expect(items[0].user_id).toBe('user-1');
  });
});
