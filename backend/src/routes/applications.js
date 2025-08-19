import express from 'express';
import { Application } from '../models/Application.js';

export function createApplicationsRouter(io) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    const applications = await Application.find().sort({ createdAt: -1 }).lean();
    res.json({ applications });
  });

  router.post('/', async (req, res) => {
    const { candidateName, role, yearsOfExperience, resumeLink, stage } = req.body;
    if (!candidateName || !role || typeof yearsOfExperience !== 'number') {
      return res.status(400).json({ error: 'candidateName, role, yearsOfExperience are required' });
    }
    const created = await Application.create({
      candidateName,
      role,
      yearsOfExperience,
      resumeLink,
      stage: stage || 'Applied',
    });
    io.emit('applications_updated');
    res.status(201).json({ application: created });
  });

  router.put('/:id/stage', async (req, res) => {
    const { id } = req.params;
    const { stage } = req.body;
    if (!['Applied', 'Interview', 'Offer', 'Rejected'].includes(stage)) {
      return res.status(400).json({ error: 'Invalid stage' });
    }
    const updated = await Application.findByIdAndUpdate(id, { stage }, { new: true });
    if (!updated) {
      return res.status(404).json({ error: 'Not found' });
    }
    io.emit('applications_updated');
    res.json({ application: updated });
  });

  router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const payload = req.body || {};
    const updated = await Application.findByIdAndUpdate(id, payload, { new: true });
    if (!updated) {
      return res.status(404).json({ error: 'Not found' });
    }
    io.emit('applications_updated');
    res.json({ application: updated });
  });

  router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    const deleted = await Application.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Not found' });
    }
    io.emit('applications_updated');
    res.json({ ok: true });
  });

  return router;
}


