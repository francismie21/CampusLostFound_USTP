import React, {
  useCallback,
  useMemo,
  useState
} from 'react';

import {
  Alert,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import {useFocusEffect} from '@react-navigation/native';
import {CampusItem, ItemType} from '../types';
import {getItems} from '../services/storage';

import {
  Button,
  EmptyState,
  ItemCard,
  ScreenLoader
} from '../components/UI';

import {colors} from '../utils/theme';

const appLogo = require('../../assets/images/ustp-logo.png');

export default function HomeScreen({navigation}: any) {
  const [items, setItems] = useState<CampusItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | ItemType>('all');

  const load = async () => {
    try {
      setItems(await getItems());
    } catch (e) {
      Alert.alert(
        'Could not load items',
        e instanceof Error
          ? e.message
          : 'Check your connection and try again.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const filtered = useMemo(
    () =>
      items.filter(
        i =>
          (filter === 'all' || i.type === filter) &&
          `${i.title} ${i.description} ${i.location} ${i.category}`
            .toLowerCase()
            .includes(search.toLowerCase())
      ),
    [items, filter, search]
  );

  if (loading) return <ScreenLoader />;

  return (
    <View style={{
      flex: 1,
      backgroundColor: colors.bg,
      padding: 16
    }}>

      {/* USTP Branding Header */}
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 18
      }}>
        <Image
          source={appLogo}
          style={{
            width: 76,
            height: 76,
            marginRight: 12
          }}
          resizeMode="contain"
        />

        <View style={{flex: 1}}>
          <Text style={{
            fontSize: 22,
            fontWeight: '900',
            color: colors.navy
          }}>
            Campus Lost & Found
          </Text>

          <Text style={{
            color: colors.muted,
            marginTop: 4,
            fontSize: 13
          }}>
            USTP Campus Community
          </Text>

          <Text style={{
            color: colors.navy,
            marginTop: 3,
            fontSize: 12,
            fontWeight: '700'
          }}>
            Find it. Report it. Return it.
          </Text>
        </View>
      </View>

      {/* Search */}
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search item, category, or location..."
        placeholderTextColor="#829AB1"
        style={{
          backgroundColor: 'white',
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 12,
          padding: 13,
          marginBottom: 12,
          color: colors.text
        }}
      />

      {/* Filters */}
      <View style={{
        flexDirection: 'row',
        gap: 8,
        marginBottom: 12
      }}>
        {(['all', 'lost', 'found'] as const).map(f => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={{
              paddingVertical: 8,
              paddingHorizontal: 16,
              borderRadius: 22,
              backgroundColor:
                filter === f ? colors.navy : 'white',
              borderWidth: 1,
              borderColor: colors.border
            }}
          >
            <Text style={{
              fontWeight: '700',
              color: filter === f ? 'white' : colors.text
            }}>
              {f === 'all'
                ? 'All items'
                : f === 'lost'
                  ? 'Lost'
                  : 'Found'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Report Buttons */}
      <View style={{
        flexDirection: 'row',
        gap: 9,
        marginBottom: 13
      }}>
        <View style={{flex: 1}}>
          <Button
            title="＋ Report Lost"
            onPress={() =>
              navigation.navigate('AddItem', {
                itemType: 'lost'
              })
            }
          />
        </View>

        <View style={{flex: 1}}>
          <Button
            title="＋ Report Found"
            secondary
            onPress={() =>
              navigation.navigate('AddItem', {
                itemType: 'found'
              })
            }
          />
        </View>
      </View>

      {/* Items List */}
      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        renderItem={({item}) => (
          <ItemCard
            item={item}
            onPress={() =>
              navigation.navigate('ItemDetails', {
                itemId: item.id
              })
            }
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
          />
        }
        ListEmptyComponent={
          <EmptyState
            title="No items found"
            description="Try another search or create a new lost or found report."
          />
        }
        showsVerticalScrollIndicator={false}
      />

    </View>
  );
}
