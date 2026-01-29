# MindSync AI - AI-Powered Mental Health Management System

A comprehensive React Native mobile application for psychiatric practice management with AI-powered clinical insights.

## Features

- 🩺 **Patient Management**: Complete patient records and clinical history
- 📅 **Appointment Scheduling**: Smart calendar with time-based filtering
- 🎙️ **Session Recording**: Real-time voice transcription with AI analysis
- 🧠 **AI Clinical Insights**: DSM-5 diagnostic indicators and session summaries
- 📝 **Session Notes**: Comprehensive clinical documentation with AI assistance
- 📊 **Dashboard Analytics**: Real-time statistics and insights
- 🔐 **Secure Authentication**: JWT-based user authentication

## Tech Stack

### Frontend (React Native)
- React Native 0.83.1
- TypeScript
- React Navigation
- Axios for API calls
- AsyncStorage for local data

### Backend (Node.js)
- Express.js
- PostgreSQL database
- OpenAI GPT-4 integration
- JWT authentication
- PDFKit for report generation

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL database
- OpenAI API key
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update the `.env` file with your credentials:
- `DATABASE_URL`: Your PostgreSQL connection string
- `JWT_SECRET`: A secure random string
- `OPENAI_API_KEY`: Your OpenAI API key
- `PORT`: Server port (default: 5000)

5. Start the backend server:
```bash
npm start
```

### Frontend Setup

1. Navigate to the app directory:
```bash
cd DnycareApp
```

2. Install dependencies:
```bash
npm install
```

3. Update the API base URL in `src/api/client.ts`:
```typescript
const BASE_URL = 'http://YOUR_IP_ADDRESS:5000/api';
```

4. For Android:
```bash
npx react-native run-android
```

5. For iOS:
```bash
cd ios && pod install && cd ..
npx react-native run-ios
```

## Building for Production

### Android APK
```bash
cd android
./gradlew assembleRelease
```

The APK will be at: `android/app/build/outputs/apk/release/app-release.apk`

## Project Structure

```
MindSync-AI/
├── backend/                 # Node.js backend
│   ├── routes/             # API routes
│   ├── middleware/         # Authentication middleware
│   └── server.js           # Main server file
├── DnycareApp/             # React Native app
│   ├── src/
│   │   ├── api/           # API client
│   │   ├── components/    # Reusable components
│   │   └── screens/       # App screens
│   ├── android/           # Android native code
│   └── ios/               # iOS native code
└── README.md
```

## Key Features Explained

### AI Session Analysis
- Real-time speech-to-text transcription
- Automatic DSM-5 diagnostic indicator detection
- AI-generated session summaries
- Clinical insights and recommendations

### Appointment Management
- Weekly calendar view
- Time-based filtering (Today, Week, Month)
- Auto-hide past appointments
- One-click session start from appointments

### Clinical Documentation
- Rich text editor for clinical notes
- AI writing assistance
- Treatment plan templates
- PDF export functionality

## Security Notes

⚠️ **Important**: Never commit the `.env` file to version control. It contains sensitive credentials.

## License

This project is proprietary software.

## Support

For issues or questions, please contact the development team.
