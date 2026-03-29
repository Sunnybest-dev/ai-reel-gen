import { create } from 'zustand';
import axios from 'axios';

const useStore = create((set, get) => ({
  job: null,
  project: null,
  isLoading: false,
  error: null,

  pollJobStatus: async () => {
    const { job } = get();
    if (!job || job.status === 'completed' || job.status === 'failed') {
      return;
    }

    try {
      const response = await axios.get(`/api/jobs/${job.id}`);
      const updatedJob = response.data;
      set({ job: updatedJob });

      if (updatedJob.status === 'processing' || updatedJob.status === 'queued') {
        setTimeout(get().pollJobStatus, 2000); // Poll every 2 seconds
      } else if (updatedJob.status === 'completed') {
        // Fetch the final project details to get the videoUrl
        const projectResponse = await axios.get(`/api/projects/${job.projectId}`);
        set({ project: projectResponse.data, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error("Polling failed", error);
      set({ error: 'Failed to get job status.', isLoading: false });
    }
  },

  generateVideo: async (prompt, duration, style) => {
    set({ isLoading: true, error: null, job: null, project: null });
    try {
      // 1. Create Project
      const projectResponse = await axios.post('/api/projects', {
        prompt,
        duration,
        style,
      });
      const project = projectResponse.data;

      // 2. Start Rendering
      const renderResponse = await axios.post(`/api/projects/${project.id}/render`);
      const { jobId } = renderResponse.data;

      // 3. Start polling for status
      set({ job: { id: jobId, status: 'queued' } });
      get().pollJobStatus();
    } catch (error) {
      console.error("Generation failed", error);
      set({ error: 'Failed to start video generation.', isLoading: false });
    }
  },
}));

export default useStore;