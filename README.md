# ✨ Glowdrop – Beauty Services & Products App

<p align="center">
  <strong>Your Beauty, Your Style, Your Routine.</strong>
</p>

<p align="center">
  A modern mobile application that connects users with professional beauty experts, helps them discover recommended beauty products, and build personalized self-care routines.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white" />
  <img src="https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" />
</p>

---

## 📌 About The Project

**Glowdrop** is a professional beauty service and product discovery mobile application developed using React Native and TypeScript.

The application provides a convenient platform where users can explore beauty professionals, view their services, check ratings and reviews, book appointments, discover recommended beauty products, and create personalized beauty routines.

Glowdrop aims to combine beauty services and self-care product management into one seamless mobile experience.

## 🚀 Key Features

### 1. Authentication & User Management
- User registration and login.
- Email and password authentication using Firebase.
- User profile creation and management.
- Secure user-specific profile storage.

### 2. Professional Services
- Browse beauty professionals.
- View detailed professional profiles.
- Explore available services, prices, and durations.
- Check professional availability.
- View customer ratings and reviews.
- Bookmark favorite professionals.
- Filter professionals by ratings, price, and availability.
- Book appointments directly.

### 3. Beauty Product Discovery
- Browse curated beauty products.
- View product details and benefits.
- Explore product ingredients.
- Access product recommendations and reviews.

### 4. Personalized Beauty Routine
- Create personalized beauty routines.
- Add selected products to routines.
- Manage daily product usage.
- Organize personal self-care activities.

### 5. Appointment Booking
- Book beauty services.
- Store appointment information in Firebase Firestore.
- Manage appointment history.
- Maintain user-specific booking records.
- Check available appointment slots.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React Native | Cross-platform mobile development |
| TypeScript | Type safety and maintainable code |
| Expo | Development and application builds |
| Firebase Authentication | User authentication |
| Cloud Firestore | Database and data management |
| JavaScript | Application logic |
| Git & GitHub | Version control and project hosting |

---

## 📱 App Screenshots

The following screenshots demonstrate the application's interface and major functionalities.

| Screen | Preview |
|---|---|
| Authentication | `assets/images/demopic-7.jpg` |
| Home Screen | `assets/images/demopic-3.jpg` |
| Professional Listing | `assets/images/demopic-8.jpg` |
| Professional About | `assets/images/demopic-4.jpg` |
| Professional Services | `assets/images/demopic-5.jpg` |
| Professional Reviews | `assets/images/demopic-1.jpg` |
| Product Details | `assets/images/demopic-6.jpg` |
| Routine Builder | `assets/images/demopic-2.jpg` |

> Screenshots are stored in the `assets/images/` directory. You can add actual image previews here using relative Markdown image paths.

---

## 🔥 Firebase Integration

Glowdrop uses Firebase to provide backend functionality.

**Firebase Authentication**
- Handles email/password registration and login.
- Identifies users through unique Firebase Authentication UIDs.

**Cloud Firestore**
- Stores user profiles.
- Stores appointment records.
- Manages appointment slot information.
- Supports optional professional and service catalogs.

**Security**
- User profiles are stored under `users/{firebaseAuthUid}`.
- Users can access and update their own profiles.
- Authentication passwords are never stored in Firestore.
- Firestore security rules control access to user-specific data.

---

## 📂 Project Structure

```text
GLOWDROP/
│
├── app/
│   ├── (auth)/
│   ├── (tabs)/
│   ├── booking/
│   └── ...
│
├── assets/
│   └── images/
│
├── components/
│
├── screens/
│
├── types/
│
├── firestore.rules
├── firebaseconfig.ts
├── .env.example
├── package.json
└── README.md
```

*Note: This is a simplified overview of the project structure.*

---

## ⚙️ Getting Started

Follow these steps to run Glowdrop locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Atifullah2451/GLOWDROP.git
```

### 2. Navigate to the Project

```bash
cd GLOWDROP
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Firebase

- Open Firebase Console.
- Create or select a Firebase project.
- Enable Email/Password authentication.
- Create a Cloud Firestore database.
- Get your Firebase application configuration.
- Copy `.env.example` to `.env`.
- Add your Firebase configuration values using the required `EXPO_PUBLIC_` environment variable names.
- Publish the provided `firestore.rules`.

**Important:** Never upload your `.env` file or private credentials to GitHub.

### 5. Start the Application

```bash
npx expo start
```

You can then run the application using an Android emulator, iOS simulator, or compatible Expo development environment.

---

## 🎨 Design Inspiration

Glowdrop's interface is inspired by modern beauty and service application designs.

- [Beauty Service App UI – Dribbble](https://dribbble.com/shots/22017249-Beauty-Service-App-UI)
- [Home Cleaning Service App UI – Dribbble](https://dribbble.com/shots/21975282-Home-Cleaning-Service-App-UI)
- [Skin Care App Design – Dribbble](https://dribbble.com/shots/21700382-Skin-Care-App-design)
- [Inventory App Design – Dribbble](https://dribbble.com/shots/24566846-Inventory-app-Profile)

The design focuses on a clean layout, modern visuals, smooth navigation, and a premium beauty experience.

---

## 🎯 Project Objectives

- Develop a cross-platform mobile application.
- Implement Firebase-based authentication.
- Integrate cloud database functionality.
- Build a professional appointment booking system.
- Provide beauty product discovery functionality.
- Create personalized self-care routines.
- Practice real-world React Native and TypeScript development.

---

## 👨‍💻 Developer

**Atifullah**

GitHub: [@Atifullah2451](https://github.com/Atifullah2451)

Project Repository: [GLOWDROP](https://github.com/Atifullah2451/GLOWDROP)

---

<p align="center">
  <strong>Glowdrop – Beauty Meets Technology ✨</strong>
  <br />
  Built with React Native, TypeScript & Firebase.
</p>
