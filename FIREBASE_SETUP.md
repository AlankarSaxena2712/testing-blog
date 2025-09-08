# Firebase Setup Instructions

Follow these steps to set up Firebase for your BlogHub application:

## 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter your project name (e.g., "BlogHub" or "my-blog-app")
4. Choose whether to enable Google Analytics (optional)
5. Wait for the project to be created

## 2. Enable Authentication

1. In your Firebase project, click "Authentication" in the left sidebar
2. Click "Get started" 
3. Go to the "Sign-in method" tab
4. Enable "Email/Password" provider
5. Click "Save"

## 3. Create Firestore Database

1. Click "Firestore Database" in the left sidebar
2. Click "Create database"
3. Choose "Start in test mode" (we'll secure it later)
4. Select a location closest to your users
5. Click "Done"

## 4. Enable Storage

1. Click "Storage" in the left sidebar
2. Click "Get started"
3. Keep the default security rules for now
4. Select the same location as your Firestore database
5. Click "Done"

## 5. Get Firebase Configuration

1. Click on the gear icon (⚙️) next to "Project Overview"
2. Select "Project settings"
3. Scroll down to "Your apps" section
4. Click the web icon (</>) to add a web app
5. Register your app with a nickname (e.g., "BlogHub Web")
6. Copy the Firebase configuration object

## 6. Configure Your App

1. Open `src/config/firebase.js` in your project
2. Replace the placeholder values with your actual Firebase config:

```javascript
const firebaseConfig = {
  apiKey: "your-actual-api-key",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-actual-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "your-messaging-sender-id",
  appId: "your-app-id"
};
```

## 7. Set up Security Rules

### Firestore Rules
1. Go to "Firestore Database" → "Rules"
2. Replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read and write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Posts are readable by everyone, writable by authenticated users
    match /posts/{postId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && request.auth.uid == resource.data.authorId;
      
      // Comments subcollection
      match /comments/{commentId} {
        allow read: if true;
        allow create: if request.auth != null;
        allow update, delete: if request.auth != null && request.auth.uid == resource.data.authorId;
      }
    }
  }
}
```

### Storage Rules
1. Go to "Storage" → "Rules"
2. Replace the default rules with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /post-images/{imageId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /avatars/{userId} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

3. Click "Publish" for both rule sets

## 8. Test Your Setup

1. Start your development server: `npm run dev`
2. Try creating an account
3. Try creating a blog post
4. Check the Firebase Console to see if data is being saved

## Troubleshooting

### Common Issues:

1. **"Firebase not configured" error**: 
   - Make sure you replaced all placeholder values in firebase.js
   - Check that your project ID matches

2. **Authentication not working**:
   - Ensure Email/Password is enabled in Authentication settings
   - Check browser console for specific error messages

3. **Database permission denied**:
   - Verify your Firestore security rules are set up correctly
   - Make sure the user is authenticated before trying to write data

4. **Image upload failing**:
   - Check Storage security rules
   - Ensure Firebase Storage is enabled

### Need Help?
If you encounter any issues, check the browser console for error messages and refer to the [Firebase documentation](https://firebase.google.com/docs).
