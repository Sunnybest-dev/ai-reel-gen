const { Worker } = require('bullmq');
const { PrismaClient } = require('@prisma/client');
const axios = require('axios');
const { connection } = require('./queue');

const prisma = new PrismaClient();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

const worker = new Worker('video-generation', async (job) => {
  const { projectId, scenes } = job.data;
  console.log(`Processing project ${projectId} with ${scenes.length} scenes...`);

  try {
    // Update job status
    await prisma.renderJob.update({
      where: { id: job.id },
      data: { status: 'processing', progress: 10 }
    });

    // 1. Scene Generation Loop
    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      
      console.log(`Generating scene ${i + 1}/${scenes.length}: ${scene.description}`);
      
      // Call Python AI Service
      const response = await axios.post(`${AI_SERVICE_URL}/generate-clip`, {
        prompt: scene.description,
        duration: scene.duration,
        seed: scene.seed || Math.floor(Math.random() * 1000000),
        aspect_ratio: "16:9" 
      });

      const { video_url } = response.data;

      // Update Scene in DB
      await prisma.scene.update({
        where: { id: scene.id },
        data: { 
          videoClipUrl: video_url,
          status: 'done'
        }
      });

      // Update Job Progress
      const progress = 10 + Math.floor(((i + 1) / scenes.length) * 80);
      await job.updateProgress(progress);
      await prisma.renderJob.update({
        where: { id: job.id },
        data: { progress }
      });
    }

    // 2. Stitching (Mocked for now)
    // In a real app, you'd download all clips and run ffmpeg concat.
    
    await prisma.videoProject.update({
      where: { id: projectId },
      data: { 
        status: 'completed', 
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' 
      }
    });

    await prisma.renderJob.update({
      where: { id: job.id },
      data: { status: 'completed', progress: 100 }
    });

    console.log(`Project ${projectId} completed.`);

  } catch (error) {
    console.error(`Job ${job.id} failed:`, error);
    await prisma.renderJob.update({
      where: { id: job.id },
      data: { status: 'failed', error: error.message }
    });
    throw error;
  }
}, { connection });

module.exports = worker;