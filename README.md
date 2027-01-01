# Campus Lost & Found App – USTP

## About the Project

I developed this project together with my groupmates as part of our final project in IT 313 – Mobile Programming.

Our project is called **Campus Lost & Found App – USTP**. I came up with the idea of creating a mobile application that can help students and other members of USTP report and find lost or found belongings inside the campus.

I wanted to make an application that is simple, useful, and easy to use. Through this app, users can post lost or found items, upload pictures, search for reports, and manage the items they have reported.

## Features of the Application

These are the features that we included in our application:

- **Registration** – Users can create their own accounts.
- **Login** – Users can log in using their registered accounts.
- **Home Screen** – Displays the available lost and found reports.
- **Report Lost Items** – Users can report items they have lost.
- **Report Found Items** – Users can post items they have found.
- **Upload Images** – Users can upload or take pictures of items.
- **Search and Filter** – Users can search for specific lost or found items.
- **Item Details** – Users can view the information about an item.
- **Update Item Status** – Users can update the status of their reports.
- **My Reports** – Users can view the reports they have created.
- **Delete Reports** – Users can delete their own reports after confirmation.
- **User Profile** – Users can view and manage their profile.
- **Profile Picture** – Users can change or remove their profile picture.
- **Logout** – Users can log out of their accounts.

## Technologies I Used

These are the technologies and tools that I used with my groupmates in developing the application:

- React Native
- Expo
- TypeScript
- React Navigation
- Supabase
- AsyncStorage
- Expo Image Picker
- Expo Application Services (EAS Build)

## How to Run the Application

To run our project on a computer, follow these steps:

1. Download or clone our project from GitHub.
2. Open the project folder using Visual Studio Code.
3. Open the terminal.
4. Install the required dependencies:

```bash
npm install
```

5. Configure the required Supabase environment variables.
6. Start the application:

```bash
npx expo start
```

7. Scan the QR code using Expo Go on an Android device.

## Database and Backend

For our backend, I used Supabase together with my groupmates. We used it for user authentication and database management.

We also used AsyncStorage for local data storage and demo mode when the Supabase backend is not configured.

## Demo Account

For testing and demonstration, users can register their own account through the application.

**Demo Email:** [Insert demo email]  
**Demo Password:** [Insert demo password]

Note: We recommend using a test account for demonstration purposes.

## Functionality Log

During the development of our application, I worked with my groupmates to implement and check the following functionalities:

| Functionality | Description |
|---|---|
| Registration | Allows users to create an account. |
| Login | Allows users to access their accounts. |
| Home Screen | Displays lost and found reports. |
| Create Report | Allows users to submit lost or found item information. |
| Image Upload | Allows users to attach pictures of items. |
| Search and Filter | Helps users find specific reports. |
| Item Details | Shows the information about a selected item. |
| Update Status | Allows users to update their item report status. |
| My Reports | Shows the reports created by the logged-in user. |
| Delete Report | Allows users to delete their own reports. |
| Profile | Allows users to manage their profile information. |
| Logout | Allows users to end their current session. |

## Project Structure

This is the basic folder structure of our application:

```text
CampusLostFound/
│
├── src/
│   ├── screens/
│   ├── services/
│   ├── context/
│   └── components/
│
├── assets/
├── app.json
├── package.json
├── tsconfig.json
└── README.md
```

## Testing

While developing the application, I tested its main features to check if they were working properly.

I also used this command to check for TypeScript errors:

```bash
npm run typecheck
```

We tested the application using an Android device and checked its connection to Supabase.

## Current Limitations

While working on this project, I also noticed some features that can still be improved:

- Local demo data is stored only on the device.
- Shared data between users requires a properly configured Supabase backend.
- The application does not yet have a complete item claim-request process.
- Real-time messaging and notifications are not yet available.

## Future Improvements

If I have more time to improve this application, I would like to add the following features:

- Real-time notifications.
- A complete item claiming and verification process.
- In-app messaging between users.
- Better search and filtering options.
- Additional account security features.

## Team Members and Contributions

I worked on this project together with my groupmates. We divided the tasks to help us complete the application.

| Team Member | Contribution |
|---|---|
| Ontario, Francismie P. | I worked on the UI design and application screens, including login, registration, home screens, and account-related screens. |
| Bihag, Carrenjoy S. | Worked on the backend, Supabase integration, authentication, and database management. |
| Ebarly, Dominic Ambrose | Worked on the lost and found features, image upload, and application testing. |

## Project Information

- **Project Title:** Campus Lost & Found App – USTP
- **Course:** IT 313 – Mobile Programming
- **Platform:** Android
- **Framework:** React Native with Expo
- **Programming Language:** TypeScript
- **Backend:** Supabase
- **GitHub Repository:** https://github.com/francismie21/CampusLostFound_USTP.git

## Conclusion

Developing this application was a great learning experience for me. I learned more about mobile application development, database integration, and working with a team.

Even though we experienced some challenges during the development process, I was able to improve my skills and understand how to build a mobile application using React Native and Expo.

This project is one of the ways I applied what I learned in IT 313 – Mobile Programming.