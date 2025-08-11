import { Request, Response } from 'express';
import * as PlaybookService from '../services/playbooks.service';
import { AuthenticatedRequest } from '../type';

export async function createPlaybook(req: AuthenticatedRequest, res: Response) {
  const result = await PlaybookService.create(req.user!, req.body);
  res.status(201).json({ message: 'Playbook created', result });
}

export async function getPlaybooks(req: AuthenticatedRequest, res: Response) {
  const playbooks = await PlaybookService.getAll(req.user!);
  res.json({ playbooks });
}

export async function deletePlaybook(req: AuthenticatedRequest, res: Response) {
  await PlaybookService.remove(req.user!, Number(req.params.id));
  res.json({ message: 'Playbook deleted' });
}

export async function updatePlaybook(req: AuthenticatedRequest, res: Response) {
  await PlaybookService.update(req.user!, Number(req.params.id), req.body);
  res.json({ message: 'Playbook updated' });
}

export async function simulateTrigger(req: AuthenticatedRequest, res: Response) {
  const result = await PlaybookService.simulate(req.user!, req.body.trigger);
  res.json({ matches: result });
}