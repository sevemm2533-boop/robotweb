# 🚀 Firebase Setup Guide for Robot Software Department Website

Follow these steps to set up your Google Firebase project and enable the database for your BBS.

## 1. Create a Firebase Project
1.  Go to the [Firebase Console](https://console.firebase.google.com/).
2.  Click **"Add project"** and name it (e.g., `robot-software-web`).
3.  (Optional) Enable Google Analytics and click **"Create project"**.

## 4. Create "posts" Collection
1.  In the Firestore dashboard, click **"Start collection"**.
2.  Collection ID: `posts`.
3.  Add a document with its first field:
    - Field name: `title`, Type: `string`, Value: `Welcome!`.
4.  Click **"Save"**.

## 5. Configure app.js
Open `app.js` in your local directory and replace the `firebaseConfig` placeholder with your actual keys from Step 2.

> [!IMPORTANT]
> Keep your API keys private. If you deploy this to a public server, make sure to set up **Firebase Security Rules** to protect your data.
