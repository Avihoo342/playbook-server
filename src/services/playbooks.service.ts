import prisma from '../db';

const allowedTriggers = ['Malware Detected', 'Login Attempt', 'Phishing Alert'];
const allowedActions = ['Isolate Host', 'Notify Admin', 'Block IP'];

interface MinimalUser {
  id: number;
}

export async function create(user: MinimalUser, data: any) {
  const { name, trigger, actions } = data;
  validatePlaybook(trigger, actions);
  return await prisma.playbook.create({
    data: {
      name,
      trigger,
      actions: JSON.stringify(actions),
      userId: user.id,
    },
  });
}

export async function getAll(user: MinimalUser) {
  const result = await prisma.playbook.findMany({ where: { userId: user.id } });
  return result.map((pb) => ({ ...pb, actions: JSON.parse(pb.actions) }));
}

export async function remove(user: MinimalUser, id: number) {
  const deleted = await prisma.playbook.deleteMany({ where: { id, userId: user.id } });
  if (deleted.count === 0) throw { message: 'Not found or unauthorized', status: 404 };
}

export async function update(user: MinimalUser, id: number, data: any) {
  const { name, trigger, actions } = data;
  validatePlaybook(trigger, actions);

  const updated = await prisma.playbook.updateMany({
    where: { id, userId: user.id },
    data: { name, trigger, actions: JSON.stringify(actions) },
  });

  if (updated.count === 0) throw { message: 'Not found or unauthorized', status: 404 };
}

export async function simulate(user: MinimalUser, trigger: string) {
  if (!allowedTriggers.includes(trigger)) throw { message: 'Invalid trigger', status: 400 };

  const result = await prisma.playbook.findMany({ where: { userId: user.id, trigger } });
  return result.map((pb) => ({ ...pb, actions: JSON.parse(pb.actions) }));
}

function validatePlaybook(trigger: string, actions: string[]) {
  if (!allowedTriggers.includes(trigger)) throw { message: 'Invalid trigger', status: 400 };
  if (!Array.isArray(actions) || actions.length < 1 || actions.length > 3) {
    throw { message: 'Invalid or too many actions (1–3)', status: 400 };
  }
  if (!actions.every((a) => allowedActions.includes(a))) {
    throw { message: 'Invalid actions in array', status: 400 };
  }
}