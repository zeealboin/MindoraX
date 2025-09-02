# 🚀 MindoraX Focus - React Native Mobile App

A powerful productivity and focus tracking mobile application built with React Native and Expo. Transform your study sessions with intelligent time management, progress tracking, and gamified learning.

## ✨ Features

### 🎯 **Pomodoro Timer**
- **Customizable Focus Sessions**: Adjustable timer from 15 minutes to 200 minutes
- **Smart Break System**: Automatic short and long break management
- **Subject Integration**: Color-coded timer rings based on selected study subjects
- **Task Management**: Add up to 12 tasks per session with check/uncheck functionality
- **Session Tracking**: Automatic session counting and progress monitoring

### 📊 **Analytics Dashboard**
- **Multi-Period Views**: Day, Week, and Month analytics with detailed breakdowns
- **Hourly Tracking**: Apple Screen Time-style hourly study distribution
- **Subject Distribution**: Visual representation of study time per subject
- **Progress Charts**: Interactive bar charts and ring charts for data visualization
- **Real-time Updates**: Live data updates as you complete study sessions

### 🏆 **XP & Ranking System**
- **Valorant-Style Ranks**: Iron → Bronze → Silver → Gold → Platinum → Diamond → Ascendant → Immortal → Radiant
- **Sub-tier Progression**: Each tier divided into 3 sub-tiers (1, 2, 3)
- **Precise XP Calculation**: 0.05 XP per 15 minutes of focused study
- **Daily Decay System**: -5 XP per day of inactivity to maintain competitive progression
- **Animated Badges**: Tier-specific colors and pulsing animations for achievements

### 👤 **Profile Management**
- **Customizable Profile**: Edit name, username, pronouns, and bio
- **Study Statistics**: Total hours, sessions completed, average per day, current streak
- **Weekly Goals**: Set and track weekly study targets (10h, 20h, 40h, 60h, 80h)
- **Achievement Showcase**: Display current rank, XP progress, and next tier requirements
- **Data Management**: Reset functionality for testing and fresh starts

### 🎨 **User Experience**
- **Dark/Light Mode**: Toggle between themes for comfortable viewing
- **Smooth Animations**: Confetti bursts on achievements, animated progress bars
- **Responsive Design**: Optimized for both iOS and Android devices
- **Intuitive Navigation**: Bottom tab navigation with clear iconography
- **Local Notifications**: Session completion alerts and reminders

## 🛠️ Tech Stack

- **Frontend**: React Native with Expo
- **Language**: TypeScript for type safety
- **Navigation**: React Navigation v6 with bottom tabs
- **State Management**: React Context API with global AppContext
- **Data Persistence**: AsyncStorage for local data storage
- **Charts & Graphics**: React Native SVG for custom visualizations
- **Notifications**: Expo Notifications for local alerts
- **Styling**: React Native StyleSheet with custom theme system

## 📱 Platform Support

- ✅ **iOS**: Full support via Expo Go and native builds
- ✅ **Android**: Full support via Expo Go and native builds
- 🔄 **Web**: Can be adapted for web deployment

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (Xcode) or Android Emulator
- Expo Go app on your mobile device

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/zeealboin/MindoraX.git
   cd MindoraX/mobile
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npx expo start --lan
   ```

4. **Run on your device**
   - Scan the QR code with Expo Go app
   - Or press `i` for iOS simulator, `a` for Android emulator

## 📁 Project Structure

```
mobile/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── AppHeader.tsx    # App header with MindoraX logo
│   │   ├── FeedPost.tsx     # Social feed post component
│   │   ├── GradientText.tsx # Gradient text for branding
│   │   └── StoryCircle.tsx  # User story circles
│   ├── screens/             # Main app screens
│   │   ├── Home.tsx         # Main feed and social interface
│   │   ├── Pomodoro.tsx     # Timer and task management
│   │   ├── Analytics.tsx    # Study statistics and charts
│   │   └── Profile.tsx      # User profile and achievements
│   ├── store/               # Global state management
│   │   └── AppContext.tsx   # Main app context and logic
│   ├── hooks/               # Custom React hooks
│   ├── theme/               # Color schemes and styling
│   └── lib/                 # Utility functions
├── assets/                  # Images and static assets
├── App.tsx                  # Main app component
└── index.ts                 # App entry point
```

## 🔧 Development

### Key Components

- **AppContext**: Centralized state management for all app data
- **Session Events**: Comprehensive logging of study sessions with timestamps
- **XP Algorithm**: Precise XP calculation and decay system
- **Analytics Engine**: Real-time data aggregation and visualization

### State Management

The app uses React Context for global state management, handling:
- User subjects and tasks
- Timer settings and active sessions
- Profile data and XP progression
- Analytics data and session history
- Theme preferences and app settings

### Data Flow

1. **User starts a Pomodoro session** → Timer begins, XP accrual starts
2. **Session completion** → XP awarded, session logged, analytics updated
3. **Data persistence** → All changes saved to AsyncStorage
4. **Real-time updates** → UI reflects changes immediately across all screens

## 📊 Analytics Features

### Day View
- Hourly breakdown (12 AM - 11 PM)
- Subject color coding
- Stacked bar charts
- Apple Screen Time style

### Week View
- Daily totals for the current week
- Progress towards weekly goals
- Subject distribution

### Month View
- Monthly study trends
- Achievement milestones
- Long-term progress tracking

## 🎮 Gamification

### XP System
- **Base Rate**: 0.05 XP per 15 minutes of study
- **Session Bonus**: Additional XP for completing full sessions
- **Daily Decay**: -5 XP per inactive day to maintain engagement
- **Tier Progression**: 100 XP required per sub-tier advancement

### Ranking Tiers
- **Iron** (1-3): Beginner level
- **Bronze** (1-3): Novice level
- **Silver** (1-3): Intermediate level
- **Gold** (1-3): Advanced level
- **Platinum** (1-3): Expert level
- **Diamond** (1-3): Master level
- **Ascendant** (1-3): Elite level
- **Immortal** (1-3): Legendary level
- **Radiant**: Ultimate achievement

## 🔄 Building & Deployment

### Development Build
```bash
npx expo start
```

### Production Build
```bash
npx expo build:android  # For Android
npx expo build:ios      # For iOS
```

### EAS Build (Recommended)
```bash
npm install -g @expo/eas-cli
eas build --platform all
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is part of the MindoraX Focus application suite. All rights reserved.

## 🙏 Acknowledgments

- Built with React Native and Expo
- Inspired by productivity and focus techniques
- Designed for students and professionals seeking better time management

---

**Ready to transform your productivity? Start your first Pomodoro session now! 🚀**
