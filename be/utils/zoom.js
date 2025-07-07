const axios = require('axios');

// Function to get Zoom access token using Server-to-Server OAuth
async function getZoomAccessToken() {
  const response = await axios.post(
    'https://zoom.us/oauth/token',
    null,
    {
      params: {
        grant_type: 'account_credentials',
        account_id: process.env.ZOOM_ACCOUNT_ID,
      },
      auth: {
        username: process.env.ZOOM_CLIENT_ID,
        password: process.env.ZOOM_CLIENT_SECRET,
      },
    }
  );
  return response.data.access_token;
}

// Function to create a Zoom meeting
async function createZoomMeeting({ topic, startTime }) {
  const accessToken = await getZoomAccessToken();

  const response = await axios.post(
    'https://api.zoom.us/v2/users/me/meetings',
    {
      topic,
      type: 2,
      start_time: startTime,
      duration: 30,
      timezone: 'Asia/Kolkata',
      settings: {
        join_before_host: true,
        approval_type: 0,
        registration_type: 1,
        enforce_login: false,
        waiting_room: false,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
}

module.exports = { createZoomMeeting }; 