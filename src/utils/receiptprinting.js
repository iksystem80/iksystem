// IK System -> IK Local Print Agent (Windows).
// Pairing is performed ONLY on Settings > Printer Setup.
const AGENT_ORIGIN = 'http://127.0.0.1:17391';
const TOKEN_KEY = 'ik-local-print-agent-token-v1';

async function requestAgent(path, options = {}, timeoutMs = 3500) {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), timeoutMs);
  try {
    let response;
    try {
      response = await fetch(`${AGENT_ORIGIN}${path}`, {
        ...options,
        cache: 'no-store',
        signal: abort.signal
      });
    } catch (error) {
      const failure = new Error(error?.name === 'AbortError'
        ? 'IK Local Print Agent did not respond. Open the Windows system tray app and verify port 17391.'
        : 'Cannot connect to IK Local Print Agent at 127.0.0.1:17391. Check that it is running, your website origin is allowed, and browser localhost access is permitted.');
      failure.code = 'AGENT_OFFLINE';
      throw failure;
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.message || `IK Local Print Agent returned HTTP ${response.status}.`);
      error.status = response.status;
      error.code = response.status === 401 ? 'PAIRING_REQUIRED' : 'AGENT_ERROR';
      throw error;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function pairingRequired() {
  const error = new Error('Printer is not paired on this computer. Open Settings > Printer Setup to pair it.');
  error.code = 'PAIRING_REQUIRED';
  return error;
}

export function hasLocalPrinterToken() {
  return Boolean(localStorage.getItem(TOKEN_KEY));
}

export function forgetLocalPrinterPairing() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function getLocalPrinterStatus() {
  const health = await requestAgent('/health', { method: 'GET' }, 3500);
  return { ...health, browserPaired: hasLocalPrinterToken() };
}

export async function pairLocalPrinter(code) {
  const normalized = String(code ?? '').trim();
  if (!/^\d{6}$/.test(normalized)) {
    throw new Error('Enter the six-digit code shown in the IK Local Print Agent tray app.');
  }
  const status = await getLocalPrinterStatus();
  if (!status?.ok) throw new Error('IK Local Print Agent is not ready.');
  if (!status.printerReady) throw new Error('Select a Windows printer in IK Local Print Agent before pairing.');
  const result = await requestAgent('/pair', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: normalized })
  });
  if (!result?.token) throw new Error('IK Local Print Agent did not return a pairing token.');
  localStorage.setItem(TOKEN_KEY, result.token);
  return result;
}

export async function printMachineReceipts(receipts) {
  if (!Array.isArray(receipts) || receipts.length === 0) return;
  // No pairing prompt and no browser printing fallback during assignment.
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) throw pairingRequired();

  const status = await getLocalPrinterStatus();
  if (!status?.ok) throw new Error('IK Local Print Agent service is not ready.');
  if (!status.printerReady) throw new Error('Select a Windows printer in IK Local Print Agent.');

  try {
    return await requestAgent('/print', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-IK-Token': token },
      body: JSON.stringify({ receipts })
    }, 30000);
  } catch (error) {
    if (error.status === 401) {
      forgetLocalPrinterPairing();
      throw pairingRequired();
    }
    throw error;
  }
}
