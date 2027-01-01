# Campus Lost & Found App – USTP

## About the Project

We developed Campus Lost & Found – USTP as our final project for IT 313 – Mobile Programming.

Our goal in developing this mobile application is to help USTP students easily report lost items and share information about found items within the campus.

Through this application, we want to provide students with a convenient way to browse, search, report, and manage lost and found items. We also integrated Supabase to support online authentication, database management, and image storage.

## Features

### User Authentication

- User Sign In and Registration
- Supabase User Authentication
- Registration and Login Validation
- Error Handling and User Feedback
- User Session Management

### Lost and Found Management

- Browse Lost and Found Items
- Search Items
- Filter Lost, Found, and All Reports
- Create Lost and Found Reports
- Upload or Take Item Photos
- View Item Details and Status
- Update Item Status
- My Reports
- Delete Own Reports with Confirmation

### User Profile

- View and Manage User Profile
- Upload and Change Profile Picture
- Remove Profile Picture
- User Logout

### Backend and Storage

- Supabase Database Integration
- Supabase Authentication
- Supabase Image Storage
- Local Demo Mode using AsyncStorage
- Local Storage for Profile Picture Information

### Application Quality

- Form Validation
- Error Handling
- Confirmation Dialogs
- TypeScript Type Checking
- Android APK Build using EAS Build

## Technologies Used

- React Native
- Expo
- TypeScript
- React Navigation
- Supabase
- AsyncStorage
- Expo Image Picker
- EAS Build

## Application Screenshots

We will add actual screenshots of our application here to show its interface and functionality.

The screenshots will include:

- Login Screen
- Registration Screen
- Home Screen
- Lost and Found Reports
- Search and Filter
- Create Report Screen
- Item Details Screen
- My Reports Screen
- User Profile Screen

## Project Structure

We organized our project into different folders to make the code easier to manage, understand, and maintain.

- `src/components` – Contains reusable user interface components.
- `src/screens` – Contains the different application screens.
- `src/navigation` – Handles navigation between screens.
- `src/context` – Manages authentication and user sessions.
- `src/services` – Handles Supabase and local storage operations.
- `src/types` – Contains TypeScript type definitions.
- `src/utils` – Contains helper functions and utilities.

## Testing and Build

During development, we checked and tested the application to make sure that its main features were working properly.

We performed TypeScript checking using `npm run typecheck` and manually tested the application's navigation, authentication, report management, image selection, and data handling.

We also integrated Supabase for online database and authentication services and used Expo Application Services (EAS Build) to generate an Android APK.

## Current Limitations

- Local demo data is only stored on the current device.
- Supabase cloud mode is needed to share data between users.
- Our application does not yet have a complete claim-request workflow.
- In-app messaging and push notifications are not yet implemented.

## Future Enhancements

For future improvements, we plan to consider adding the following features:

- Complete item claim-request workflow.
- In-app messaging between users.
- Push notifications for item updates.
- Improved item verification and claiming process.
- Additional security and application improvements.

## Team Contributions

| Team Member             | Assigned Task                 | Contribution                                                                                           |
| ----------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------ |
| Ontario, Francismie     | UI Design and Screens         | I worked on the application interface, login, registration, home screens, and account-related screens. |
| Bihag, Carrenjoy        | Backend and Database          | Worked on Supabase integration, authentication, and data storage.                                      |
| Ebarly, Dominic Ambrose | App Functionality and Testing | Worked on lost and found features, image uploading, and application testing.                           |

## Project Information

**Project:** Campus Lost & Found App-USTP

**Course:** IT 313 – Mobile Programming

**Platform:** Android

**Framework:** React Native with Expo

**Backend:** Supabase

**GitHub Repository:** [https://github.com/francismie21/CampusLostFound_USTP](https://github.com/francismie21/CampusLostFound_USTP)

---

We developed this application as part of our final project for IT 313 – Mobile Programming.
