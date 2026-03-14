const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API endpoint to get bot configuration
app.get('/api/bot-config', async (req, res) => {
    try {
        // In a real scenario, you would exchange a secret for a token here
        // For demonstration, we'll use values from environment variables
        const directLineUrl = process.env.DIRECTLINE_URL || 'https://directline.botframework.com';
        const botName = process.env.BOT_NAME || 'Support Bot';
        
        // If we have a secret, we could fetch a token
        const secret = process.env.DIRECTLINE_SECRET;
        let token = process.env.AUTH_TOKEN || 'mock-token';

        if (secret && secret !== 'YOUR_DIRECTLINE_SECRET') {
            try {
                const response = await axios.post('https://directline.botframework.com/v3/directline/tokens/generate', {}, {
                    headers: {
                        'Authorization': `Bearer ${secret}`
                    }
                });
                token = response.data.token;
            } catch (tokenError) {
                console.error('Error generating token:', tokenError.message);
                // Fallback to configured token if generation fails
            }
        }

        res.json({
            directLineUrl,
            authToken: token,
            botName
        });
    } catch (error) {
        console.error('API Error:', error);
        res.status(500).json({ error: 'Failed to fetch bot configuration' });
    }
});

app.listen(port, () => {
    console.log(`Backend server running at http://localhost:${port}`);
});
