require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const { videoQueue } = require('./queue');
require('./worker'); // Start worker

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// 1. Create Project & Generate Scenes
app.post('/api/projects', async (req, res) => {
  const { userId, prompt, duration, style } = req.body;

  // Ensure a demo user exists (Mock Auth)
  let user = await prisma.user.findUnique({ where: { email: "demo@autoreel.ai" } });
  if (!user) {
    user = await prisma.user.create({ data: { email: "demo@autoreel.ai" } });
  }

  // Simple Scene Segmentation Logic
  // In production, use an LLM (GPT-4) to break prompt into scenes
  const sceneCount = Math.ceil(duration / 5); // 5 seconds per scene
  const scenesData = Array.from({ length: sceneCount }).map((_, i) => ({
    order: i,
    description: `${prompt}, scene ${i + 1}, ${style} style`,
    duration: 5
  }));

  try {
    const project = await prisma.videoProject.create({
      data: {
        userId: user.id,
        title: prompt.substring(0, 20),
        prompt,
        duration,
        style,
        scenes: {
          create: scenesData
        }
      },
      include: { scenes: true }
    });

    res.json(project);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 2. Start Rendering
app.post('/api/projects/:id/render', async (req, res) => {
  const { id } = req.params;

  try {
    const project = await prisma.videoProject.findUnique({
      where: { id },
      include: { scenes: true }
    });

    if (!project) return res.status(404).json({ error: "Project not found" });

    // Create Render Job
    const job = await prisma.renderJob.create({
      data: { projectId: id }
    });

    // Add to BullMQ
    await videoQueue.add('render-video', {
      projectId: id,
      scenes: project.scenes
    }, { jobId: job.id });

    res.json({ jobId: job.id, status: "queued" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 3. Get Project Details
app.get('/api/projects/:id', async (req, res) => {
  try {
    const project = await prisma.videoProject.findUnique({
      where: { id: req.params.id },
      include: { scenes: true }
    });
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 4. Get Status
app.get('/api/jobs/:id', async (req, res) => {
  const job = await prisma.renderJob.findUnique({ where: { id: req.params.id } });
  res.json(job);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));