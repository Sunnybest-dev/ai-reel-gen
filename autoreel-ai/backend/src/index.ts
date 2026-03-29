import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware (Allows JSON data to be sent to us)
app.use(cors());
app.use(express.json());

// 1. A simple Health Check route
// This lets us know the server is alive.
app.get('/', (req: Request, res: Response) => {
  res.send('AutoReel AI Backend is Running!');
});

// 2. A Placeholder route for creating a video
// We will fill this with real logic later.
app.post('/api/generate', (req: Request, res: Response) => {
  const { prompt, duration } = req.body;
  
  console.log(`Received request: "${prompt}" for ${duration} seconds`);

  res.json({
    status: 'success',
    message: 'Video generation started (Simulation)',
    data: {
      prompt,
      duration
    }
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
