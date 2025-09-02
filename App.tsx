import 'react-native-gesture-handler';
import 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View } from 'react-native';
import { useApp } from './src/store/AppContext';
import { enableScreens } from 'react-native-screens';
import HomeScreen from './src/screens/Home';
import AnalyticsScreen from './src/screens/Analytics';
import PomodoroScreen from './src/screens/Pomodoro';
import ProfileScreen from './src/screens/Profile';
import { Home, BarChart3, Timer, User } from 'lucide-react-native';
import { colors } from './src/theme/colors';

enableScreens(true);

function ScreenContainer({ title }: { title: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>{title}</Text>
    </View>
  );
}


const Tab = createBottomTabNavigator();

export default function App() {
  const { darkMode } = useApp();
  return (
    <NavigationContainer>
      <StatusBar style={darkMode ? 'light' : 'dark'} />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            height: 64,
            paddingBottom: 10,
            paddingTop: 8,
            backgroundColor: darkMode ? '#0f172a' : colors.card,
            borderTopColor: darkMode ? '#1f2937' : colors.border,
          },
          tabBarLabelStyle: {
            fontSize: 12,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: darkMode ? '#475569' : colors.likeInactive,
          tabBarIcon: ({ color, size, focused }) => {
            const iconSize = 20;
            switch (route.name) {
              case 'Home':
                return <Home color={color} size={iconSize} />;
              case 'Analytics':
                return <BarChart3 color={color} size={iconSize} />;
              case 'Pomodoro':
                return <Timer color={color} size={iconSize} />;
              case 'Profile':
                return <User color={color} size={iconSize} />;
              default:
                return null;
            }
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Pomodoro" component={PomodoroScreen} />
        <Tab.Screen name="Analytics" component={AnalyticsScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
