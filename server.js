import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Instagram API configuration
const INSTAGRAM_APP_ID = process.env.INSTAGRAM_APP_ID;
const INSTAGRAM_APP_SECRET = process.env.INSTAGRAM_APP_SECRET;
const REDIRECT_URI = process.env.REDIRECT_URI || `http://localhost:${PORT}/auth/instagram/callback`;

// Store tokens temporarily (in production, use a database)
const tokenStore = new Map();

// Step 1: Get authorization URL
app.get('/api/instagram/auth-url', (req, res) => {
  if (!INSTAGRAM_APP_ID) {
    return res.status(500).json({ 
      error: 'Instagram App ID not configured. Please set INSTAGRAM_APP_ID in .env file.' 
    });
  }

  const authUrl = `https://api.instagram.com/oauth/authorize?` +
    `client_id=${INSTAGRAM_APP_ID}&` +
    `redirect_uri=${encodeURIComponent(REDIRECT_URI)}&` +
    `scope=user_profile,user_media&` +
    `response_type=code`;

  res.json({ authUrl });
});

// Step 2: Handle OAuth callback and exchange code for token
app.get('/auth/instagram/callback', async (req, res) => {
  const { code, error } = req.query;

  if (error) {
    return res.send(`
      <html>
        <body>
          <h1>Authorization Failed</h1>
          <p>${error}</p>
          <p>You can close this window.</p>
        </body>
      </html>
    `);
  }

  if (!code) {
    return res.send(`
      <html>
        <body>
          <h1>No authorization code received</h1>
          <p>You can close this window.</p>
        </body>
      </html>
    `);
  }

  try {
    // Exchange code for access token
    const tokenResponse = await fetch('https://api.instagram.com/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: INSTAGRAM_APP_ID,
        client_secret: INSTAGRAM_APP_SECRET,
        grant_type: 'authorization_code',
        redirect_uri: REDIRECT_URI,
        code: code,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (tokenData.error) {
      return res.send(`
        <html>
          <body>
            <h1>Token Exchange Failed</h1>
            <p>${JSON.stringify(tokenData, null, 2)}</p>
            <p>You can close this window.</p>
          </body>
        </html>
      `);
    }

    // Exchange short-lived token for long-lived token
    const longLivedResponse = await fetch(
      `https://graph.instagram.com/access_token?` +
      `grant_type=ig_exchange_token&` +
      `client_secret=${INSTAGRAM_APP_SECRET}&` +
      `access_token=${tokenData.access_token}`
    );

    const longLivedData = await longLivedResponse.json();
    const accessToken = longLivedData.access_token || tokenData.access_token;
    const userId = tokenData.user_id;

    // Store token (in production, use secure storage)
    tokenStore.set(userId, accessToken);

    res.send(`
      <html>
        <body style="font-family: system-ui; padding: 40px; text-align: center;">
          <h1 style="color: #E4405F;">✅ Instagram Connected!</h1>
          <p>Your Instagram account has been successfully connected.</p>
          <p>You can close this window and return to the app.</p>
          <p style="margin-top: 20px; color: #666;">
            <small>User ID: ${userId}</small>
          </p>
          <script>
            // Send token to parent window
            window.opener.postMessage({ type: 'INSTAGRAM_TOKEN', token: '${accessToken}', userId: '${userId}' }, '*');
            setTimeout(() => window.close(), 2000);
          </script>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Token exchange error:', error);
    res.send(`
      <html>
        <body>
          <h1>Error</h1>
          <p>${error.message}</p>
          <p>You can close this window.</p>
        </body>
      </html>
    `);
  }
});

// Step 3: Get user media
app.get('/api/instagram/media', async (req, res) => {
  const { accessToken, year } = req.query;

  if (!accessToken) {
    return res.status(400).json({ error: 'Access token required' });
  }

  try {
    // Get user profile first
    const profileResponse = await fetch(
      `https://graph.instagram.com/me?fields=id,username&access_token=${accessToken}`
    );
    const profile = await profileResponse.json();

    if (profile.error) {
      return res.status(401).json({ error: 'Invalid access token', details: profile });
    }

    // Get user media
    let allMedia = [];
    let nextUrl = `https://graph.instagram.com/me/media?fields=id,media_type,media_url,thumbnail_url,timestamp,caption&access_token=${accessToken}&limit=100`;

    // Fetch all pages of media
    while (nextUrl) {
      const mediaResponse = await fetch(nextUrl);
      const mediaData = await mediaResponse.json();

      if (mediaData.error) {
        return res.status(400).json({ error: 'Failed to fetch media', details: mediaData });
      }

      allMedia = allMedia.concat(mediaData.data || []);

      // Check if there's a next page
      if (mediaData.paging && mediaData.paging.next) {
        nextUrl = mediaData.paging.next;
      } else {
        nextUrl = null;
      }
    }

    // Filter by year if specified
    if (year) {
      const yearStart = new Date(`${year}-01-01`);
      const yearEnd = new Date(`${year}-12-31T23:59:59`);
      
      allMedia = allMedia.filter(media => {
        const mediaDate = new Date(media.timestamp);
        return mediaDate >= yearStart && mediaDate <= yearEnd;
      });
    }

    // Sort by timestamp (newest first)
    allMedia.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      profile,
      media: allMedia,
      count: allMedia.length
    });
  } catch (error) {
    console.error('Error fetching media:', error);
    res.status(500).json({ error: 'Failed to fetch media', message: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    instagramConfigured: !!INSTAGRAM_APP_ID 
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📱 Instagram OAuth callback: ${REDIRECT_URI}`);
  if (!INSTAGRAM_APP_ID) {
    console.warn('⚠️  Warning: INSTAGRAM_APP_ID not set. Please configure .env file.');
  }
});
