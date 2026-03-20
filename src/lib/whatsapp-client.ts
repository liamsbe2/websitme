import { Client, LocalAuth } from 'whatsapp-web.js';
import qrcode from 'qrcode';

type WAStatus = 'initializing' | 'qr' | 'authenticated' | 'disconnected';

interface WAState {
  status: WAStatus;
  qrBase64: string | null;
  client: Client | null;
  sseClients: Set<(data: string) => void>;
}

declare global {
  // eslint-disable-next-line no-var
  var __waState: WAState | undefined;
}

function getState(): WAState {
  if (!global.__waState) {
    global.__waState = {
      status: 'initializing',
      qrBase64: null,
      client: null,
      sseClients: new Set(),
    };
  }
  return global.__waState;
}

export function initWhatsApp() {
  const state = getState();
  if (state.client) return; // already initialized

  const client = new Client({
    authStrategy: new LocalAuth({ dataPath: '.wwebjs_auth' }),
    puppeteer: {
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    },
  });

  state.client = client;

  client.on('qr', async (qr) => {
    state.status = 'qr';
    state.qrBase64 = await qrcode.toDataURL(qr);
  });

  client.on('ready', () => {
    state.status = 'authenticated';
    state.qrBase64 = null;
  });

  client.on('authenticated', () => {
    state.status = 'authenticated';
  });

  client.on('disconnected', () => {
    state.status = 'disconnected';
    state.client = null;
  });

  client.on('message', async (msg) => {
    if (msg.fromMe) return;
    const phone = msg.from.replace('@c.us', '');
    broadcastReply(phone, msg.body);
  });

  client.initialize();
}

function broadcastReply(phone: string, message: string) {
  const state = getState();
  const data = JSON.stringify({ phone, message, time: new Date().toISOString() });
  for (const send of state.sseClients) {
    try { send(data); } catch { /* ignore */ }
  }
}

export function subscribeToReplies(send: (data: string) => void): () => void {
  const state = getState();
  state.sseClients.add(send);
  return () => state.sseClients.delete(send);
}

export function getWAStatus() {
  return getState().status;
}

export function getQRCode() {
  return getState().qrBase64;
}

export async function sendWhatsAppMessage(phone: string, message: string): Promise<{ success: boolean; skipped?: boolean; reason?: string }> {
  const state = getState();
  if (!state.client || state.status !== 'authenticated') {
    return { success: false, reason: 'WhatsApp not connected' };
  }

  const cleaned = phone.replace(/\D/g, '');
  const chatId = `${cleaned}@c.us`;

  try {
    const isRegistered = await state.client.isRegisteredUser(chatId);
    if (!isRegistered) {
      return { success: false, skipped: true, reason: 'not_on_whatsapp' };
    }
    await state.client.sendMessage(chatId, message);
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { success: false, reason: msg };
  }
}

export async function sendWhatsAppReply(phone: string, message: string): Promise<{ success: boolean; reason?: string }> {
  return sendWhatsAppMessage(phone, message);
}
