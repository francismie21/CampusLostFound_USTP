
import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Text,
  View,
  Image,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from '@react-navigation/native';

import { useAuth } from '../context/AuthContext';
import { getCurrentItemsForUser } from '../services/storage';
import { CampusItem } from '../types';
import {
  Button,
  EmptyState,
  ItemCard,
  ScreenLoader,
} from '../components/UI';
import { colors } from '../utils/theme';

const PROFILE_IMAGE_KEY = 'campus_lf_profile_image';

export function MyReportsScreen({ navigation }: any) {
  const { user } = useAuth();
  const [items, setItems] = useState<CampusItem[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          if (user) {
            setItems(await getCurrentItemsForUser(user.id));
          }
        } catch (e) {
          Alert.alert(
            'Error',
            e instanceof Error
              ? e.message
              : 'Could not load your reports.'
          );
        } finally {
          setLoading(false);
        }
      })();
    }, [user?.id])
  );

  if (loading) return <ScreenLoader />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, padding: 16 }}>
      <Text style={{
        fontSize: 24,
        fontWeight: '900',
        color: colors.navy,
        marginBottom: 4,
      }}>
        My Reports
      </Text>

      <Text style={{ color: colors.muted, marginBottom: 14 }}>
        Items you have submitted.
      </Text>

      <FlatList
        data={items}
        keyExtractor={i => i.id}
        renderItem={({ item }) => (
          <ItemCard
            item={item}
            onPress={() =>
              navigation.navigate('ItemDetails', { itemId: item.id })
            }
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="No reports yet"
            description="Your lost and found reports will appear here."
          />
        }
      />
    </View>
  );
}

export function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [profileImage, setProfileImage] = useState<string | null>(null);

  const loadProfileImage = useCallback(async () => {
    const savedImage = await AsyncStorage.getItem(
      `${PROFILE_IMAGE_KEY}_${user?.id}`
    );
    setProfileImage(savedImage);
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      loadProfileImage();
    }, [loadProfileImage])
  );

  const chooseProfilePicture = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission required',
          'Please allow gallery access to select a profile picture.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (result.canceled) return;

      const imageUri = result.assets[0].uri;

      await AsyncStorage.setItem(
        `${PROFILE_IMAGE_KEY}_${user?.id}`,
        imageUri
      );

      setProfileImage(imageUri);
      Alert.alert('Success', 'Profile picture updated successfully.');
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error
          ? error.message
          : 'Could not update profile picture.'
      );
    }
  };

  const removeProfilePicture = () => {
    Alert.alert(
      'Remove Profile Picture',
      'Are you sure you want to remove your profile picture?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem(
              `${PROFILE_IMAGE_KEY}_${user?.id}`
            );
            setProfileImage(null);
          },
        },
      ]
    );
  };

  return (
    <View style={{
      flex: 1,
      backgroundColor: colors.bg,
      padding: 20,
    }}>
      <View style={{
        backgroundColor: 'white',
        padding: 22,
        borderRadius: 18,
        alignItems: 'center',
      }}>
        {profileImage ? (
          <Image
            source={{ uri: profileImage }}
            style={{
              width: 110,
              height: 110,
              borderRadius: 55,
            }}
          />
        ) : (
          <View style={{
            width: 110,
            height: 110,
            borderRadius: 55,
            backgroundColor: '#EAF0F8',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Text style={{ fontSize: 50 }}>👤</Text>
          </View>
        )}

        <Text style={{
          fontSize: 22,
          fontWeight: '900',
          color: colors.navy,
          marginTop: 14,
        }}>
          {user?.name ?? 'Student'}
        </Text>

        <Text style={{ color: colors.muted, marginTop: 4 }}>
          {user?.email}
        </Text>

        <View style={{
          height: 1,
          backgroundColor: colors.border,
          alignSelf: 'stretch',
          marginVertical: 20,
        }} />

        <TouchableOpacity
          onPress={chooseProfilePicture}
          style={{
            backgroundColor: colors.navy,
            padding: 13,
            borderRadius: 10,
            alignSelf: 'stretch',
            alignItems: 'center',
            marginBottom: 10,
          }}
        >
          <Text style={{ color: 'white', fontWeight: '800' }}>
            Change Profile Picture
          </Text>
        </TouchableOpacity>

        {profileImage && (
          <TouchableOpacity
            onPress={removeProfilePicture}
            style={{
              padding: 12,
              alignSelf: 'stretch',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <Text style={{ color: '#DC2626', fontWeight: '700' }}>
              Remove Profile Picture
            </Text>
          </TouchableOpacity>
        )}

        <Text style={{
          fontWeight: '800',
          color: colors.text,
          alignSelf: 'flex-start',
          marginTop: 12,
        }}>
          Campus Lost & Found
        </Text>

        <Text style={{
          color: colors.muted,
          alignSelf: 'flex-start',
          marginTop: 6,
        }}>
          USTP student community application.
        </Text>

        <Button
          title="Sign Out"
          secondary
          onPress={() =>
            Alert.alert(
              'Sign out',
              'Are you sure you want to sign out?',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Sign Out',
                  style: 'destructive',
                  onPress: () =>
                    signOut().catch(e =>
                      Alert.alert('Error', String(e))
                    ),
                },
              ]
            )
          }
        />
      </View>
    </View>
  );
}
