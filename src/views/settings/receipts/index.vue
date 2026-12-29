<template>
  <div class="app-container receipt-settings-page">
    <div class="page-header">
      <div>
        <h2 class="page-title">Print Receipt Settings</h2>
        <p>Configure receipts at the selected location.</p>
      </div>
      
      <el-button :disabled="!locationId" type="primary" @click="openCreate" aria-label="Add Receipt" title="Add Receipt">
        <el-icon><Plus /></el-icon>
        <span class="machine-header-action-label">Add Receipt</span>
      </el-button>
    </div>

    <div class="receipt-stats">
      <div class="receipt-stat"><span class="stat-icon"><el-icon><Tickets /></el-icon></span><div><strong>{{ receipts.length }}</strong><small>Total Receipts</small></div></div>
      <div class="receipt-stat"><span class="stat-icon"><el-icon><CircleCheck /></el-icon></span><div><strong>{{ enabledCount }}</strong><small>Enabled</small></div></div>
    </div>

    <el-card shadow="never" class="receipt-panel" v-loading="loading">
      <div class="section-head"><div><h3>Configured Receipts</h3><p>Enable receipts that should print after a successful match points given</p></div><el-button :icon="Refresh" circle plain @click="loadReceipts" /></div>
      <el-empty v-if="!loading && !receipts.length" description="No receipts configured. Nothing will print automatically.">
        <el-button type="primary" @click="openCreate" aria-label="Add Your First Receipt" title="Add Your First Receipt"><el-icon><Plus /></el-icon><span class="mobile-action-label">Add Your First Receipt</span></el-button>
      </el-empty>
      <div v-for="(item, index) in receipts" :key="item.id" class="receipt-row">
        <div class="receipt-symbol"><el-icon><Tickets /></el-icon></div>
        <div class="receipt-main"><strong>{{ item.name }}</strong><small>{{ readableFields(item.fields) }} · {{ item.paperWidth }}mm</small></div>
        <div class="receipt-actions">
          <el-checkbox :model-value="item.enabled" :disabled="busyId === item.id" @change="value => setEnabled(item, value)">Enabled</el-checkbox>
          <!--<el-button text :disabled="index === 0 || !!busyId" :icon="ArrowUp" aria-label="Move receipt up" @click="moveItem(index,-1)" />
          <el-button text :disabled="index === receipts.length-1 || !!busyId" :icon="ArrowDown" aria-label="Move receipt down" @click="moveItem(index,1)" />-->
          <el-button text type="primary" :icon="EditPen" @click="openEdit(item)" aria-label="Configure Receipt" title="Configure Receipt"><span class="mobile-action-label">Configure</span></el-button>
          <el-button text type="danger" :icon="Delete" @click="removeItem(item)" aria-label="Delete Receipt" title="Delete Receipt" />
        </div>
      </div>
      <div class="panel-footnote"><el-icon><InfoFilled /></el-icon> Receipt configurations are saved by location. Machine-assignment printing will be connected in the next step.</div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? 'Configure Receipt' : 'Add Receipt'" width="min(950px, 96vw)" :close-on-click-modal="false" destroy-on-close class="receipt-dialog">
      <div class="editor-layout">
        <div class="editor-form">
          <el-form label-position="top">
            <el-form-item label="Receipt Name" required>
              <el-input v-model="form.name" placeholder="e.g. Match Point, Roll Over" maxlength="80" show-word-limit />
            </el-form-item>
            <el-form-item label="Automatic Printing">
              <el-checkbox v-model="form.enabled">Enabled after machine assignment</el-checkbox>
            </el-form-item>
            <div class="form-label">Always Printed</div>
            <div class="fixed-fields"><span><el-icon><Check /></el-icon> Location Name</span><span><el-icon><Check /></el-icon> Current Date &amp; Time</span><span><el-icon><Check /></el-icon> Receipt Name</span></div>
            <div class="form-label">Select Receipt Information <span class="required">*</span></div>
            <el-checkbox-group v-model="form.fields" class="field-grid">
              <el-checkbox v-for="field in optionalFields" :key="field.key" :value="field.key" :label="field.key">{{ field.label }}</el-checkbox>
            </el-checkbox-group>
            <el-form-item label="Paper Size" class="spaced-form"><el-radio-group v-model="form.paperWidth"><el-radio-button :value="80">80mm</el-radio-button><el-radio-button :value="58">58mm</el-radio-button></el-radio-group></el-form-item>
            <el-form-item label="Footer Message (Optional)"><el-input v-model="form.footer" maxlength="200" show-word-limit placeholder="Thank you for visiting!" /></el-form-item>
          </el-form>
        </div>
        <div class="preview-area">
          <div class="preview-title">Live Receipt Preview <span>Sample information</span></div>
          <div class="receipt-paper-wrap">
            <div class="receipt-paper" :class="form.paperWidth === 58 ? 'paper-58' : 'paper-80'">
              <div class="paper-location">{{ locationName || 'BLUE RIDGE' }}</div>
              <div class="paper-date">{{ previewDate }}</div>
              <div class="paper-rule"></div>
              <div class="paper-name">{{ form.name.trim() || 'RECEIPT NAME' }}</div>
              <div class="paper-rule"></div>
              <div v-for="field in optionalFields.filter(f => form.fields.includes(f.key))" :key="field.key" class="paper-line"><span>{{ field.label }}</span><b>{{ field.sample }}</b></div>
              <div class="paper-rule"></div>
              <div class="paper-footer">{{ form.footer || '' }}</div>
            </div>
          </div>
          <div class="preview-note">A single layout is shared by every receipt type. The selected fields determine what appears.</div>
        </div>
      </div>
      <template #footer><el-button @click="dialogVisible = false">Cancel</el-button><el-button type="primary" :loading="saving" @click="saveItem">Save Receipt</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus, Tickets, CircleCheck, Refresh, ArrowUp, ArrowDown, EditPen, Delete, Check, InfoFilled } from '@element-plus/icons-vue';
import { useUserStore } from '@/store/modules/user';
import { getReceiptSettings, saveReceiptSetting, deleteReceiptSetting, reorderReceiptSettings } from '@/api/receiptsettings';

const userStore = useUserStore();
const locationId = computed(() => Number(userStore.locationId || 0));
const loading = ref(false), saving = ref(false), busyId = ref(null), dialogVisible = ref(false);
const receipts = ref([]), locationName = ref('');
const enabledCount = computed(() => receipts.value.filter(r => r.enabled).length);
const optionalFields = [
  { key: 'customer', label: 'Customer Name', sample: 'Ava Anderson' },
  { key: 'phone', label: 'Phone Number', sample: '(222) 100-0006' },
  { key: 'machine', label: 'Assigned Machine #', sample: '105' },
  { key: 'points', label: 'Match Points', sample: '60' },
  { key: 'employee', label: 'Assigned By', sample: 'John Smith' },
  { key: 'checkin', label: 'Check-In Time', sample: '10:30 AM' }
];
const form = reactive({ id: null, name: '', enabled: false, fields: ['customer','machine','points'], footer: 'Thank you for visiting!', paperWidth: 80 });
const previewDate = computed(() => new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date()));
const readableFields = (keys = []) => optionalFields.filter(f => keys.includes(f.key)).map(f => f.label).join(', ') || 'No optional fields';
const errorText = (error, fallback) => error?.response?.data?.message || error?.message || fallback;

async function loadReceipts() {
  if (!locationId.value) { receipts.value = []; locationName.value = ''; return; }
  loading.value = true;
  try {
    const response = await getReceiptSettings(locationId.value);
    const payload = response?.data?.data ? response.data : response;
    receipts.value = Array.isArray(payload?.data) ? payload.data.map(r => ({ ...r, id: Number(r.id), paperWidth: Number(r.paperWidth) })) : [];
    locationName.value = payload?.locationName || '';
  } catch (error) { ElMessage.error(errorText(error, 'Unable to load receipts.')); }
  finally { loading.value = false; }
}
function openCreate() {
  Object.assign(form, { id: null, name: '', enabled: false, fields: ['customer','machine','points'], footer: 'Thank you for visiting!', paperWidth: 80 });
  dialogVisible.value = true;
}
function openEdit(r) {
  Object.assign(form, { id: r.id, name: r.name, enabled: r.enabled, fields: [...r.fields], footer: r.footer || '', paperWidth: r.paperWidth });
  dialogVisible.value = true;
}
async function saveItem() {
  if (!form.name.trim()) return ElMessage.warning('Enter a receipt name.');
  if (!form.fields.length) return ElMessage.warning('Select at least one receipt field.');
  saving.value = true;
  try {
    await saveReceiptSetting({ ...form, name: form.name.trim(), locationid: locationId.value });
    dialogVisible.value = false; ElMessage.success('Receipt saved.'); await loadReceipts();
  } catch (error) { ElMessage.error(errorText(error, 'Unable to save receipt.')); }
  finally { saving.value = false; }
}
async function setEnabled(item, enabled) {
  busyId.value = item.id;
  try {
    await saveReceiptSetting({ ...item, enabled: Boolean(enabled), locationid: locationId.value });
    item.enabled = Boolean(enabled); ElMessage.success(enabled ? 'Receipt enabled.' : 'Receipt disabled.');
  } catch (error) { ElMessage.error(errorText(error, 'Unable to change receipt status.')); }
  finally { busyId.value = null; }
}
async function removeItem(item) {
  try { await ElMessageBox.confirm(`Delete receipt "${item.name}"?`, 'Delete Receipt', { type: 'warning', confirmButtonText: 'Delete', cancelButtonText: 'Cancel' }); }
  catch { return; }
  busyId.value = item.id;
  try { await deleteReceiptSetting(item.id, locationId.value); ElMessage.success('Receipt deleted.'); await loadReceipts(); }
  catch (error) { ElMessage.error(errorText(error, 'Unable to delete receipt.')); }
  finally { busyId.value = null; }
}
async function moveItem(index, offset) {
  const next = [...receipts.value];
  [next[index], next[index + offset]] = [next[index + offset], next[index]];
  busyId.value = next[index].id;
  try { await reorderReceiptSettings(locationId.value, next.map(r => r.id)); receipts.value = next; }
  catch (error) { ElMessage.error(errorText(error, 'Unable to reorder receipts.')); await loadReceipts(); }
  finally { busyId.value = null; }
}
watch(locationId, () => { dialogVisible.value = false; loadReceipts(); });
onMounted(loadReceipts);
</script>

<style scoped>
.receipt-settings-page { padding: 20px; }
.page-header { display:flex; justify-content:space-between; align-items:center; gap:16px; margin-bottom:20px; }
.page-title { margin:0 0 5px; font-size:23px; font-weight:700; }
.page-header p, .section-head p { margin:0; color:var(--el-text-color-secondary); font-size:13px; }
.receipt-stats { display:flex; gap:14px; margin-bottom:24px; }
.receipt-stat { display:flex; align-items:center; gap:12px; min-width:175px; background:var(--el-bg-color-overlay); border:1px solid var(--el-border-color-lighter); border-radius:12px; padding:14px 16px; }
.stat-icon { width:38px; height:38px; display:flex; align-items:center; justify-content:center; border-radius:11px; background:var(--el-color-primary-light-9); color:var(--el-color-primary); font-size:19px; }
.receipt-stat strong, .receipt-stat small { display:block; }
.receipt-stat strong { font-size:21px; line-height:1.2; }
.receipt-stat small { font-size:12px; color:var(--el-text-color-secondary); margin-top:3px; }
.receipt-panel { border-radius:12px; }
.section-head { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:16px; }
.section-head h3 { margin:0 0 4px; font-size:16px; }
.receipt-row { display:flex; align-items:center; gap:12px; padding:15px 2px; border-top:1px solid var(--el-border-color-lighter); }
.receipt-symbol { width:42px; height:42px; border-radius:10px; flex-shrink:0; display:flex; align-items:center; justify-content:center; background:var(--el-fill-color-light); color:var(--el-color-primary); font-size:19px; }
.receipt-main { flex:1; min-width:0; }
.receipt-main strong { display:block; font-size:14px; }
.receipt-main small { display:block; font-size:12px; color:var(--el-text-color-secondary); margin-top:5px; overflow:hidden; text-overflow:ellipsis; }
.receipt-actions { display:flex; align-items:center; gap:5px; flex-wrap:wrap; }
.receipt-actions .el-button + .el-button { margin-left:0; }
.panel-footnote { display:flex; align-items:center; gap:8px; margin-top:16px; font-size:12px; color:var(--el-text-color-secondary); }
.editor-layout { display:grid; grid-template-columns:minmax(0,1.3fr) minmax(240px,1fr); gap:24px; }
.form-label { font-weight:600; font-size:13px; margin-bottom:10px; }
.fixed-fields { display:flex; flex-direction:column; gap:8px; font-size:13px; margin-bottom:22px; color:var(--el-text-color-secondary); }
.fixed-fields span { display:flex; align-items:center; gap:7px; }
.fixed-fields .el-icon { color:var(--el-color-success); }
.required { color:var(--el-color-danger); }
.field-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:20px; }
.field-grid :deep(.el-checkbox) { margin-right:0; white-space:normal; height:auto; min-height:30px; }
.spaced-form { margin-top:5px; }
.preview-area { border-radius:12px; background:var(--el-fill-color-light); padding:18px 12px; }
.preview-title { font-weight:650; font-size:14px; text-align:center; }
.preview-title span { display:block; font-size:11px; margin-top:4px; font-weight:400; color:var(--el-text-color-secondary); }
.receipt-paper-wrap { display:flex; justify-content:center; margin-top:16px; }
.receipt-paper { box-sizing:border-box; width:300px; max-width:100%; padding:22px 17px; background:#fff; color:#151515; font-family:Arial,sans-serif; box-shadow:0 4px 18px rgba(0,0,0,.08); font-size:12px; }
.receipt-paper.paper-58 { width:218px; padding:17px 11px; font-size:10px; }
.paper-location { font-size:1.2em; font-weight:800; text-align:center; text-transform:uppercase; overflow-wrap:anywhere; }
.paper-date { text-align:center; color:#555; font-size:.9em; margin-top:6px; }
.paper-rule { border-top:1px dashed #777; margin:12px 0; }
.paper-name { font-weight:700; text-align:center; text-transform:uppercase; overflow-wrap:anywhere; }
.paper-line { display:flex; justify-content:space-between; gap:8px; padding:5px 0; }
.paper-line span { flex:1; }.paper-line b { text-align:right; flex:1; overflow-wrap:anywhere; }
.paper-footer { text-align:center; font-size:.9em; overflow-wrap:anywhere; }
.preview-note { text-align:center; color:var(--el-text-color-secondary); font-size:11px; margin-top:14px; line-height:1.5; }
@media(max-width:850px) { .editor-layout { grid-template-columns:1fr; } .receipt-row { flex-wrap:wrap; } .receipt-actions { width:100%; padding-left:54px; } }
@media(max-width:550px) { .machine-header-action-label, .mobile-action-label { display:none; } .page-header > .el-button { width:34px; padding-left:0; padding-right:0; justify-content:center; } .receipt-actions .el-button { min-width:32px; padding-left:8px; padding-right:8px; } .receipt-actions { flex-wrap:nowrap; }  .page-header { align-items:flex-start; } .receipt-stats { flex-wrap:wrap; } .receipt-stat { flex:1; min-width:130px; } .field-grid { grid-template-columns:1fr; } .receipt-actions { padding-left:0; } }
</style>
