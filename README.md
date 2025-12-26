# Instagram Recap Widget

A beautiful Instagram recap widget that displays your Instagram posts in a Locket-style grid format.

## Features

- 📸 Connect to your real Instagram account
- 🎨 Beautiful Locket-style grid display
- 📅 Filter posts by year
- ⚡ Auto-advancing slideshow
- 🎛️ Customizable speed and grid size
- 📱 Responsive design

## Setup Instructions

### 1. Create a Facebook App

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Click "My Apps" → "Create App"
3. Choose "Consumer" as the app type
4. Fill in your app details

### 2. Add Instagram Basic Display

1. In your app dashboard, go to "Add a Product"
2. Find "Instagram Basic Display" and click "Set Up"
3. Add your OAuth redirect URI: `http://localhost:3001/auth/instagram/callback`
4. Save your **App ID** and **App Secret**

### 3. Add Instagram Tester

1. Go to "Roles" → "Roles" in your app dashboard
2. Scroll to "Instagram Testers" section
3. Click "Add Instagram Testers"
4. Enter your Instagram username
5. Accept the invitation from your Instagram account:
   - Go to Instagram → Settings → Apps and Websites → Tester Invites
   - Accept the invitation

### 4. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your credentials:
   ```
   INSTAGRAM_APP_ID=your_app_id_here
   INSTAGRAM_APP_SECRET=your_app_secret_here
   PORT=3001
   REDIRECT_URI=http://localhost:3001/auth/instagram/callback
   ```

### 5. Install Dependencies

```bash
npm install
```

### 6. Run the Application

**Option 1: Run both frontend and backend separately**

Terminal 1 (Backend):
```bash
npm run dev:server
```

Terminal 2 (Frontend):
```bash
npm run dev
```

**Option 2: Run both together (requires `concurrently` package)**

```bash
npm install -g concurrently
npm run dev:all
```

### 7. Access the App

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Usage

1. Open http://localhost:5173 in your browser
2. Select the year you want to view
3. Click "เชื่อมต่อ Instagram" (Connect Instagram)
4. Authorize the app in the popup window
5. Your Instagram posts will load automatically
6. Select which posts to include in the widget
7. Click "เริ่ม Widget" (Start Widget) to view your recap!

## Demo Mode

If you don't configure Instagram API credentials, the app will automatically use demo/mock data so you can test the interface.

## Troubleshooting

### White Screen
- Make sure you're accessing `http://localhost:5173` (with port number)
- Check browser console (F12) for errors
- Ensure both frontend and backend servers are running

### Instagram Connection Fails
- Verify your `.env` file has correct credentials
- Check that you've accepted the Instagram tester invitation
- Make sure the redirect URI matches exactly: `http://localhost:3001/auth/instagram/callback`
- Check backend server logs for detailed error messages

### CORS Errors
- Ensure backend server is running on port 3001
- Check that `FRONTEND_URL` in `.env` matches your frontend URL

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS
- **Backend**: Node.js, Express
- **API**: Instagram Basic Display API

## License

MIT

