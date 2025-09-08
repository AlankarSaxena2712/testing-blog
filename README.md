# BlogHub - A Beautiful Blog Application

A modern, responsive blog application built with React and Firebase, featuring a beautiful UI/UX with all essential blogging features.

## 🚀 Features

### Core Features
- **User Authentication** - Sign up, sign in, and manage user profiles
- **Create & Edit Posts** - Rich text editor with image upload support
- **Post Management** - View, like, comment, and share posts
- **User Profiles** - Customizable profiles with avatar upload
- **Responsive Design** - Works perfectly on all devices
- **Dark/Light Mode** - Toggle between themes
- **Search & Filter** - Find posts by title, content, or tags
- **Categories & Tags** - Organize posts effectively
- **Real-time Comments** - Engage with other users
- **View Counter** - Track post engagement

### Technical Features
- **Firebase Integration** - Authentication, Firestore, and Storage
- **Material-UI Design** - Professional and modern interface
- **React Router** - Smooth navigation
- **Real-time Updates** - Live data synchronization
- **Image Upload** - Firebase Storage integration
- **Rich Text Editor** - React Quill with full formatting
- **Toast Notifications** - User feedback system
- **SEO Friendly** - Optimized for search engines

## 🛠️ Tech Stack

- **Frontend**: React 19, Material-UI, React Router
- **Backend**: Firebase (Authentication, Firestore, Storage)
- **Editor**: React Quill
- **Styling**: Material-UI with custom theming
- **Build Tool**: Vite
- **Notifications**: React Toastify

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd blog
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Set up Firebase**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Enable Authentication (Email/Password)
   - Create a Firestore database
   - Enable Storage
   - Copy your Firebase config

4. **Configure Firebase**
   - Open `src/config/firebase.js`
   - Replace the placeholder config with your actual Firebase config:
   ```javascript
   const firebaseConfig = {
     apiKey: "your-api-key",
     authDomain: "your-auth-domain",
     projectId: "your-project-id",
     storageBucket: "your-storage-bucket",
     messagingSenderId: "your-messaging-sender-id",
     appId: "your-app-id"
   };
   ```

5. **Set up Firestore Security Rules**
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

6. **Set up Storage Security Rules**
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

7. **Start the development server**
   ```bash
   npm run dev
   ```

## 🎨 UI/UX Features

### Design System
- **Modern Material Design** - Clean and professional appearance
- **Responsive Layout** - Perfect on desktop, tablet, and mobile
- **Dark/Light Theme** - User preference with persistence
- **Smooth Animations** - Enhanced user experience
- **Accessibility** - WCAG compliant with proper focus management

### User Experience
- **Intuitive Navigation** - Easy-to-use interface
- **Fast Loading** - Optimized performance
- **Real-time Feedback** - Toast notifications for all actions
- **Progressive Enhancement** - Works even when Firebase is not connected
- **Error Handling** - Graceful error messages and recovery

## 📱 Pages & Features

### Home Page
- Hero section with welcoming message
- Search and filter functionality
- Responsive post grid with cards
- Pagination for better performance
- Floating action button for quick post creation

### Authentication
- Beautiful login/signup forms
- Email validation and error handling
- Password strength requirements
- Responsive design for all devices

### Create/Edit Post
- Rich text editor with formatting options
- Image upload with preview
- Category selection and tag management
- Auto-save functionality
- Read time estimation

### Post Detail
- Full post content with proper typography
- Author information and metadata
- Like, share, and comment features
- Related posts suggestions
- Social sharing capabilities

### User Profile
- Profile customization with avatar upload
- Personal post management
- Statistics dashboard
- Account settings

## 🚀 Deployment

### Firebase Hosting (Recommended)
1. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**
   ```bash
   firebase login
   ```

3. **Initialize Firebase in your project**
   ```bash
   firebase init hosting
   ```

4. **Build the project**
   ```bash
   npm run build
   ```

5. **Deploy**
   ```bash
   firebase deploy
   ```

### Other Hosting Options
- **Netlify**: Connect your repository and deploy automatically
- **Vercel**: Import project from GitHub for instant deployment
- **GitHub Pages**: Use GitHub Actions for automated deployment

## 📊 Database Structure

### Users Collection
```javascript
{
  displayName: string,
  email: string,
  photoURL: string,
  bio: string,
  createdAt: timestamp,
  isAuthor: boolean
}
```

### Posts Collection
```javascript
{
  title: string,
  content: string,
  category: string,
  tags: array,
  imageUrl: string,
  authorId: string,
  authorName: string,
  authorEmail: string,
  authorAvatar: string,
  readTime: number,
  createdAt: timestamp,
  updatedAt: timestamp,
  likes: number,
  views: number,
  comments: number
}
```

### Comments Subcollection
```javascript
{
  content: string,
  authorId: string,
  authorName: string,
  authorAvatar: string,
  createdAt: timestamp
}
```

## 🔧 Customization

### Theming
- Modify colors in `src/App.jsx` theme configuration
- Update Material-UI components styling
- Add custom CSS in `src/index.css`

### Features
- Add new post categories in `src/pages/CreatePostPage.jsx`
- Customize editor toolbar in React Quill configuration
- Modify layout in `src/components/Layout.jsx`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **React** - UI library
- **Firebase** - Backend services
- **Material-UI** - Component library
- **React Quill** - Rich text editor
- **Vite** - Build tool

## 📞 Support

If you have any questions or need help setting up the project, please open an issue in the repository.

---

Made with ❤️ using React and Firebase+ Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
