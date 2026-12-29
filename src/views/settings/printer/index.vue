<template>
  <div class="app-container">
    <div class="page-heading">
      <div>
        <h2>Printer Setup</h2>
        <p>Pair this browser with IK Local Print Agent on this PC.</p>
      </div>
      <el-button :loading="checking" class="refresh-button" aria-label="Refresh printer status" title="Refresh printer status" @click="refreshStatus"><el-icon><Refresh /></el-icon><span class="refresh-label">Refresh</span></el-button>
    </div>

    <el-card shadow="never" class="setup-card">
      <div class="section-head">
        <div class="section-icon"><el-icon><Printer /></el-icon></div>
        <div>
          <h3>Local printer connection</h3>
          <p>Assignments print silently only after this computer has been paired.</p>
        </div>
      </div>
      <div class="status-list">
        <div class="status-line">
          <span>Local agent</span>
          <el-tag :type="agentOnline ? 'success' : 'danger'" effect="plain">{{ agentOnline ? 'Connected' : 'Offline' }}</el-tag>
        </div>
        <div class="status-line">
          <span>Windows printer</span>
          <el-tag :type="printerReady ? 'success' : 'warning'" effect="plain">{{ printerReady ? 'Ready' : 'Not configured' }}</el-tag>
        </div>
        <div class="status-line">
          <span>This browser</span>
          <el-tag :type="browserPaired ? 'success' : 'info'" effect="plain">{{ browserPaired ? 'Paired' : 'Not paired' }}</el-tag>
        </div>
      </div>
      <el-alert v-if="statusError" :title="statusError" type="warning" show-icon :closable="false" class="feedback" />
      <el-alert v-else-if="browserPaired" title="This browser has a saved pairing. Receipt printing is ready if the agent still accepts the token." type="success" :closable="false" show-icon class="feedback" />
    </el-card>

    <el-card shadow="never" class="setup-card">
      <div class="section-head">
        <div class="section-icon"><el-icon><Link /></el-icon></div>
        <div>
          <h3>Pair with IK System</h3>
          <p>Open the IK tray icon, choose a Windows printer, then enter its current six-digit code here.</p>
        </div>
      </div>
      <el-form label-position="top" @submit.prevent="pairPrinter" class="pair-form">
        <el-form-item label="Six-digit pairing code">
          <el-input v-model="pairingCode" maxlength="6" clearable inputmode="numeric" placeholder="Enter 6-digit code" class="pair-input" @keyup.enter="pairPrinter" />
        </el-form-item>
        <div class="actions">
          <el-button type="primary" :loading="pairing" :disabled="!agentOnline || !printerReady || !/^\d{6}$/.test(pairingCode)" @click="pairPrinter">Pair This Browser</el-button>
          <el-button :disabled="!browserPaired" @click="removePairing">Forget Pairing</el-button>
        </div>
      </el-form>
      <p class="help">Pairing is stored in this browser profile only. Another Windows PC or browser profile needs its own pairing.</p>
      <p class="help">Pairing a new browser can invalidate the previous pairing on this Windows agent.</p>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { Printer, Refresh, Link } from '@element-plus/icons-vue';
import { getLocalPrinterStatus, pairLocalPrinter, forgetLocalPrinterPairing, hasLocalPrinterToken } from '@/utils/receiptprinting';

const checking = ref(false);
const pairing = ref(false);
const pairingCode = ref('');
const agentOnline = ref(false);
const printerReady = ref(false);
const browserPaired = ref(hasLocalPrinterToken());
const statusError = ref('');

async function refreshStatus() {
  checking.value = true;
  statusError.value = '';
  try {
    const status = await getLocalPrinterStatus();
    agentOnline.value = status?.ok === true;
    printerReady.value = status?.printerReady === true;
    browserPaired.value = hasLocalPrinterToken();
  } catch (error) {
    agentOnline.value = false;
    printerReady.value = false;
    statusError.value = error?.message || 'Cannot connect to local print agent.';
  } finally {
    checking.value = false;
  }
}

async function pairPrinter() {
  if (pairing.value || !/^\d{6}$/.test(pairingCode.value)) return;
  pairing.value = true;
  try {
    await pairLocalPrinter(pairingCode.value);
    pairingCode.value = '';
    browserPaired.value = true;
    ElMessage.success('Printer paired successfully. Assign Machine can now print automatically.');
    await refreshStatus();
  } catch (error) {
    ElMessage.error(error?.message || 'Unable to pair printer.');
  } finally {
    pairing.value = false;
  }
}

function removePairing() {
  forgetLocalPrinterPairing();
  browserPaired.value = false;
  ElMessage.success('Saved pairing removed from this browser.');
}

onMounted(refreshStatus);
</script>

<style scoped>
.printer-setup-page { max-width: 920px; margin: 0 auto; padding: 24px; }
.page-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:16px; margin-bottom:22px; }
.page-heading h2 { margin:0 0 6px; font-size:23px; font-weight:650; }
.page-heading p, .section-head p, .help { color:var(--el-text-color-secondary); margin:0; line-height:1.6; }
.setup-card { margin-bottom:18px; border-color:var(--el-border-color-lighter); border-radius:12px; }
.section-head { display:flex; gap:12px; align-items:center; margin-bottom:20px; }
.section-head h3 { margin:0 0 4px; font-size:16px; font-weight:650; }
.section-icon { display:flex; align-items:center; justify-content:center; width:44px; height:44px; border-radius:10px; background:var(--el-color-primary-light-9); color:var(--el-color-primary); flex-shrink:0; font-size:22px; }
.status-list { border-top:1px solid var(--el-border-color-lighter); }
.status-line { display:flex; align-items:center; justify-content:space-between; gap:20px; padding:13px 2px; border-bottom:1px solid var(--el-border-color-lighter); }
.feedback { margin-top:18px; }
.pair-form { max-width:450px; }
.pair-input { max-width:230px; }
.actions { display:flex; flex-wrap:wrap; gap:8px; }
.actions :deep(.el-button) { margin-left:0; }
.help { font-size:12px; margin-top:14px; }
@media(max-width:600px) { .printer-setup-page{padding:16px;} .page-heading{align-items:center;} .section-head{align-items:flex-start;} .refresh-label{display:none;} .refresh-button{width:34px;padding:0;flex-shrink:0;} }
</style>
