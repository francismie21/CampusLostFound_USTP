export type ItemStatus = 'open' | 'claimed' | 'returned';
export type ItemType = 'lost' | 'found';
export type CampusItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  date_lost_found: string;
  type: ItemType;
  status: ItemStatus;
  image_url?: string | null;
  user_id: string;
  contact: string;
  created_at: string;
};
export type UserProfile = { id: string; name: string; email: string };
export type RootStackParamList = { Login: undefined; Register: undefined; Main: undefined; ItemDetails: { itemId: string }; AddItem: { itemType?: ItemType } };
export type MainTabParamList = { Home: undefined; MyReports: undefined; Profile: undefined };
