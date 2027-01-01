
import React, { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Field, ScreenLoader } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { createItem, getItems, updateItemStatus } from '../services/storage';
import { CampusItem, ItemType, RootStackParamList } from '../types';
import { colors } from '../utils/theme';

export function AddItemScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'AddItem'>) {
  const { user } = useAuth();
  const type: ItemType = route.params?.itemType ?? 'lost';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Personal item');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [contact, setContact] = useState(user?.email ?? '');
  const [image, setImage] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const chooseImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('Permission needed', 'Allow photo library access.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });

      if (!result.canceled) {
        setImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Image error', String(error));
    }
  };

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('Permission needed', 'Allow camera access.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        quality: 0.7,
      });

      if (!result.canceled) {
        setImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Camera error', String(error));
    }
  };

  const submit = async () => {
    if (busy) return;

    if (
      !title.trim() ||
      !description.trim() ||
      !location.trim() ||
      !contact.trim()
    ) {
      Alert.alert(
        'Missing information',
        'Please complete the title, description, location, and contact fields.'
      );
      return;
    }

    if (!user) {
      Alert.alert('Login required', 'Please login again.');
      return;
    }

    try {
      setBusy(true);

      await createItem(
        {
          title: title.trim(),
          description: description.trim(),
          category: category.trim(),
          location: location.trim(),
          date_lost_found: date,
          type,
          user_id: user.id,
          contact: contact.trim(),
        },
        image
      );

      Alert.alert(
        'Report submitted',
        'Your item report has been saved successfully.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.log('SUBMIT ERROR:', error);

      const message =
        error instanceof Error
          ? `${error.name}: ${error.message}`
          : JSON.stringify(error);

      Alert.alert('Could not submit', message || 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 18 }}
    >
      <Text
        style={{
          fontSize: 24,
          fontWeight: '900',
          color: colors.navy,
          marginBottom: 5,
        }}
      >
        Report {type === 'lost' ? 'a lost item' : 'a found item'}
      </Text>

      <Text style={{ color: colors.muted, marginBottom: 18 }}>
        Provide clear details so the owner can identify the item.
      </Text>

      <View
        style={{
          backgroundColor: 'white',
          padding: 16,
          borderRadius: 16,
        }}
      >
        <Field
          label="Item name"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Black wallet"
        />

        <Field
          label="Category"
          value={category}
          onChangeText={setCategory}
          placeholder="e.g. ID, gadget, bag"
        />

        <Field
          label="Description"
          value={description}
          onChangeText={setDescription}
          multiline
          placeholder="Describe the item, color, brand, or identifying marks"
        />

        <Field
          label="Campus location"
          value={location}
          onChangeText={setLocation}
          placeholder="e.g. Library, Canteen, Building"
        />

        <Field
          label="Date (YYYY-MM-DD)"
          value={date}
          onChangeText={setDate}
        />

        <Field
          label="Contact information"
          value={contact}
          onChangeText={setContact}
          placeholder="Email or safe contact method"
        />

        <Text
          style={{
            fontWeight: '800',
            color: colors.text,
            marginBottom: 8,
          }}
        >
          Item photo (optional)
        </Text>

        {image ? (
          <Image
            source={{ uri: image }}
            style={{
              height: 170,
              borderRadius: 12,
              marginBottom: 8,
            }}
          />
        ) : null}

        <Button title="Take a photo" secondary onPress={takePhoto} />

        <Button
          title="Choose from gallery"
          secondary
          onPress={chooseImage}
        />

        <Button
          title={busy ? 'Submitting...' : 'Submit report'}
          onPress={submit}
          disabled={busy}
        />
      </View>
    </ScrollView>
  );
}

export function ItemDetailsScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'ItemDetails'>) {
  const [item, setItem] = useState<CampusItem | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const load = async () => {
    try {
      setItem(
        (await getItems()).find((i) => i.id === route.params.itemId) ?? null
      );
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Could not load item.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [route.params.itemId]);

  if (loading) return <ScreenLoader />;

  if (!item) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <Text>Item not found.</Text>
        <Button title="Go back" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const mark = async (status: 'claimed' | 'returned') => {
    try {
      await updateItemStatus(item.id, status);
      setItem({ ...item, status });
      Alert.alert('Updated', `Item marked as ${status}.`);
    } catch (error) {
      Alert.alert(
        'Update failed',
        error instanceof Error ? error.message : 'Try again.'
      );
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 18 }}
    >
      <View
        style={{
          backgroundColor: 'white',
          padding: 18,
          borderRadius: 16,
        }}
      >
        {item.image_url ? (
          <Image
            source={{ uri: item.image_url }}
            style={{
              height: 210,
              borderRadius: 12,
              marginBottom: 16,
            }}
          />
        ) : (
          <View
            style={{
              height: 140,
              backgroundColor: '#EAF0F8',
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
            }}
          >
            <Text style={{ fontSize: 55 }}>
              {item.type === 'lost' ? '🔎' : '🎒'}
            </Text>
          </View>
        )}

        <Text
          style={{
            fontSize: 25,
            fontWeight: '900',
            color: colors.navy,
          }}
        >
          {item.title}
        </Text>

        <Text
          style={{
            color: item.type === 'lost' ? colors.red : colors.green,
            fontWeight: '800',
            marginTop: 7,
          }}
        >
          {item.type.toUpperCase()} • {item.status.toUpperCase()}
        </Text>

        <Text
          style={{
            fontSize: 15,
            color: colors.text,
            lineHeight: 23,
            marginTop: 18,
          }}
        >
          {item.description}
        </Text>

        <View style={{ marginTop: 16, gap: 10 }}>
          <Text style={{ color: colors.muted }}>
            Category: <Text style={{ color: colors.text, fontWeight: '700' }}>{item.category}</Text>
          </Text>
          <Text style={{ color: colors.muted }}>
            Location: <Text style={{ color: colors.text, fontWeight: '700' }}>{item.location}</Text>
          </Text>
          <Text style={{ color: colors.muted }}>
            Date: <Text style={{ color: colors.text, fontWeight: '700' }}>{item.date_lost_found}</Text>
          </Text>
          <Text style={{ color: colors.muted }}>
            Contact: <Text style={{ color: colors.text, fontWeight: '700' }}>{item.contact}</Text>
          </Text>
        </View>

        {item.status === 'open' && item.user_id === user?.id && (
          <>
            <Button title="Mark as claimed" onPress={() => mark('claimed')} />
            <Button
              title="Mark as returned"
              secondary
              onPress={() => mark('returned')}
            />
          </>
        )}

        {item.user_id === user?.id && (
          <Text style={{ color: colors.muted, fontSize: 12, marginTop: 12 }}>
            You posted this report.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}
