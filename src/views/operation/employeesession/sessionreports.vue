<template>
  <div class="app-container">
    <div class="page-header">
      <div class="header-left">
        <el-button class="back-button" circle aria-label="Back" @click="router.back()">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>

        <div>
          <h2 class="page-title">Session # {{ session?.sessionNumber ?? session?.id ?? route.params.sessionId }}</h2>
          <div class="page-subtitle" v-if="session">
            {{ session.employeeName }}
          </div>
        </div>
      </div>
      <div v-if="session && !session.clockOut" class="header-actions">
        <el-button type="danger" class="action-button" :loading="closingBusy" @click="openCloseSession">
          <el-icon><SwitchButton /></el-icon>
          <span>Close Session</span>
        </el-button>
      </div>
    </div>

    <el-skeleton v-if="loading"
                 :rows="7"
                 animated />

    <template v-else-if="session">
      <!-- EMPLOYEE / SESSION BANNER -->
      <el-card shadow="never"
               class="employee-banner employee-session-banner">
        <div class="employee-header">
          <div class="employee-profile">
            <el-avatar :size="54"
                       :src="session.employeeAvatar">
              {{ initials(session.employeeName) }}
            </el-avatar>

            <div class="employee-profile-text">
              <h2>
                {{ session.employeeName || 'Employee' }}
              </h2>

              <div class="employee-period">
                Session # {{ session.sessionNumber ?? session.id }}
              </div>
            </div>
          </div>

          <div class="session-grid">
            <div>
              <span>Clock In</span>
              <strong>{{ formatDateTime(session.clockIn) }}</strong>
            </div>

            <div>
              <span>Clock Out</span>
              <strong>
                {{ session.clockOut ? formatDateTime(session.clockOut) : 'In Progress' }}
              </strong>
            </div>

            <div>
              <span>Duration</span>
              <strong>{{ formatDuration(session) }}</strong>
            </div>
          </div>
        </div>
      </el-card>

      <!-- REPORTS -->
      <div class="section-heading">
        <div>
          <h3>Session Reports</h3>
          <span class="section-description">
            Select a report to view session activity.
          </span>
        </div>
      </div>

      <div class="report-grid">
        <button class="report-option active"
                type="button"
                @click="openPointsReport">
          <div class="report-icon points">
            <el-icon>
              <Coin />
            </el-icon>
          </div>

          <div class="report-copy">
            <strong>Points Report</strong>

            <span>
              Review points assigned to customers during this session.
            </span>

            <div class="mini-stats">
              <span>
                {{ session.pointEntries }} entries
              </span>

              <span>
                {{ Number(session.totalPoints || 0).toLocaleString() }}
                points
              </span>
            </div>
          </div>

          <el-icon class="arrow">
            <ArrowRight />
          </el-icon>
        </button>

        <button class="report-option active"
                type="button"
                @click="openShiftReport">
          <div class="report-icon shift">
            <el-icon>
              <Wallet />
            </el-icon>
          </div>

          <div class="report-copy">
            <strong>Shift Report</strong>

            <span>
              Opening cash, points, expenses, additional cash,
              withdrawals, closing and handover.
            </span>

            <div class="mini-stats">
              <span>
                {{
                  session.clockOut
                    ? 'Closed shift'
                    : 'Shift in progress'
                }}
              </span>

              <span>
                {{ session.pointEntries }} point entries
              </span>
            </div>
          </div>

          <el-icon class="arrow">
            <ArrowRight />
          </el-icon>
        </button>

        <button class="report-option active"
                type="button"
                @click="openTicketOutReport">
          <div class="report-icon ticket-out">
            <el-icon>
              <Tickets />
            </el-icon>
          </div>

          <div class="report-copy">
            <strong>Ticket Out Report</strong>

            <span>
              Review Ticket Out amounts, machines, customers and photo entries from this session.
            </span>

            <div class="mini-stats">
              <span>{{ Number(session.ticketOutEntries || 0).toLocaleString() }} tickets</span>
              <span>{{ money(session.ticketOutTotal) }}</span>
            </div>
          </div>

          <el-icon class="arrow">
            <ArrowRight />
          </el-icon>
        </button>

        <button class="report-option active"
                type="button"
                @click="openRaffleReport">
          <div class="report-icon shift">
            <el-icon>
              <Trophy />
            </el-icon>
          </div>

          <div class="report-copy">
            <strong>Raffle Report</strong>

            <span>
              Review raffle winners, machines, payouts and winner photos from this session.
            </span>

            <div class="mini-stats">
              <span>{{ Number(session.raffleEntries || 0).toLocaleString() }} winners</span>
              <span>{{ money(session.raffleTotal) }}</span>
            </div>
          </div>

          <el-icon class="arrow">
            <ArrowRight />
          </el-icon>
        </button>

        <button class="report-option active"
                type="button"
                @click="openBonusReport">
          <div class="report-icon">
            <el-icon>
              <Present />
            </el-icon>
          </div>

          <div class="report-copy">
            <strong>Bonus Report</strong>

            <span>
              Review bonus payouts, machines, customers and photo entries from this session.
            </span>

            <div class="mini-stats">
              <span>{{ Number(session.bonusEntries || 0).toLocaleString() }} bonuses</span>
              <span>{{ money(session.bonusTotal) }}</span>
            </div>
          </div>

          <el-icon class="arrow">
            <ArrowRight />
          </el-icon>
        </button>

        <button class="report-option active"
                type="button"
                @click="openLuckyBirdReport">
          <div class="report-icon">
            <el-icon>
              <Trophy />
            </el-icon>
          </div>

          <div class="report-copy">
            <strong>Lucky Bird Report</strong>

            <span>
              Review Lucky Bird payouts, machines, customers and photo entries from this session.
            </span>

            <div class="mini-stats">
              <span>{{ Number(session.luckyBirdEntries || 0).toLocaleString() }} Lucky Birds</span>
              <span>{{ money(session.luckyBirdTotal) }}</span>
            </div>
          </div>

          <el-icon class="arrow">
            <ArrowRight />
          </el-icon>
        </button>
      </div>
    </template>

    <el-dialog v-model="handoverDialogOpen"
               title="Close Session"
               width="500px"
               class="handover-dialog close-session-dialog"
               destroy-on-close
               @closed="resetCloseSession">
      <div class="close-session-balance">
        <span>Closing Balance</span>
        <strong>{{ money(closeSummary.balance) }}</strong>
      </div>

      <el-form label-position="top" class="close-session-form" @submit.prevent="closeSession">
        <el-form-item label="Transfer to">
          <el-radio-group v-model="closeSessionForm.mode" class="close-session-mode">
            <el-radio-button value="employee">Employee</el-radio-button>
            <el-radio-button value="admin">Shift Close</el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="closeSessionForm.mode === 'employee'" label="Employee">
          <el-select v-model="closeSessionForm.touserid" filterable placeholder="Select employee" style="width:100%">
            <el-option v-for="person in recipients" :key="person.id" :value="person.id" :label="person.name" />
          </el-select>
          <div v-if="!recipients.length" class="hint">No other employee is clocked in.</div>
        </el-form-item>

        <el-form-item v-else label="Admin">
          <el-select v-model="closeSessionForm.toadminid" filterable placeholder="Select Admin" style="width:100%">
            <el-option v-for="person in adminRecipients" :key="person.id" :value="person.id" :label="person.name" />
          </el-select>
          <div v-if="!adminRecipients.length" class="hint">No Admin is available.</div>
        </el-form-item>

        <el-form-item label="Cash Counted">
          <el-input v-model="closeSessionForm.actualcash" inputmode="decimal" :placeholder="String(closeSummary.balance ?? '0.00')">
            <template #prefix>$</template>
          </el-input>
        </el-form-item>

        <el-form-item label="Notes (optional)">
          <el-input v-model="closeSessionForm.notes" maxlength="500" />
        </el-form-item>

        <div class="handover-dialog-actions">
          <el-button @click="handoverDialogOpen = false">Cancel</el-button>
          <el-button type="primary" :loading="closingBusy" :disabled="closingBusy || !canCloseSession" native-type="submit">
            <el-icon><SwitchButton /></el-icon>
            <span>{{ closeSessionForm.mode === 'employee' ? 'Close & Hand Over' : 'Close Shift & Hand Over' }}</span>
          </el-button>
        </div>
      </el-form>
    </el-dialog>
  </div>
</template>

<script setup>

import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';

import { useUserStore } from '@/store/modules/user';
import { useRefreshStore } from '@/store/modules/refresh';
import { getEmployeeSessionReport } from '@/api/employeesession';
import request from '@/utils/request';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const refreshStore = useRefreshStore();

const loading = ref(false);
const session = ref(null);
const closingBusy = ref(false);
const handoverDialogOpen = ref(false);
const closeSummary = ref({});
const recipients = ref([]);
const adminRecipients = ref([]);
const closeSessionForm = ref({ mode: 'employee', touserid: null, toadminid: null, actualcash: '', notes: '' });
const canCloseSession = computed(() => closeSessionForm.value.mode === 'employee'
    ? Boolean(closeSessionForm.value.touserid && recipients.value.length)
    : Boolean(closeSessionForm.value.toadminid && adminRecipients.value.length));
const validAmount = (v, allowZero = false) => /^(?:0|[1-9]\d{0,8})(?:\.\d{1,2})?$/.test(String(v).trim())
    && (Number(v) > 0 || (allowZero && Number(v) === 0));

function resetCloseSession() {
    closeSessionForm.value = {
      mode: recipients.value.length ? 'employee' : 'admin',
      touserid: null,
      toadminid: adminRecipients.value.length === 1 ? adminRecipients.value[0].id : null,
      actualcash: '',
      notes: ''
    };
}

async function openCloseSession() {
    if (!session.value || session.value.clockOut || !userStore.locationId) return;
    try {
      closingBusy.value = true;
      // Load the SELECTED employee's live balance and possible recipients.
      const response = await request({
        url: `/employeefinance/admin/session/${session.value.id}/close-details`,
        method: 'get',
        params: { locationid: userStore.locationId }
      });
      const data = response?.data || {};
      closeSummary.value = data.summary || {};
      recipients.value = data.recipients || [];
      adminRecipients.value = data.adminRecipients || [];

      // An entirely empty shift has no cash to hand over. Use the existing
      // authorized Admin attendance clock-out, as employees do for empty shifts.
      const totals = closeSummary.value;
      const isEmptyShift = [
        'entry_count', 'pointsCount', 'raffleCount', 'ticketOutCount',
        'bonusCount', 'luckyBirdCount'
      ].every(key => Number(totals[key] || 0) === 0);
      if (isEmptyShift) {
        try {
          await ElMessageBox.confirm(
            'This shift has no financial transactions. Clock out this employee?',
            'Confirm Session Close',
            { type: 'warning', confirmButtonText: 'Close Session' }
          );
        } catch { return; }
        await request({
          url: `/employeesession/reports/session/${session.value.id}/admin-clockout`,
          method: 'post',
          data: { locationid: userStore.locationId }
        });
        ElMessage.success('Employee clocked out successfully.');
        await loadSession();
        return;
      }

      resetCloseSession();
      handoverDialogOpen.value = true;
    } catch (error) {
      ElMessage.error(error?.response?.data?.message || error?.message || 'Unable to load closing details.');
    } finally {
      closingBusy.value = false;
    }
}

async function closeSession() {
    if (closingBusy.value || !session.value || session.value.clockOut) return;
    const form = closeSessionForm.value;
    if (form.mode === 'employee' && !form.touserid) return ElMessage.warning('Select the receiving employee.');
    if (form.mode === 'admin' && !form.toadminid) return ElMessage.warning('Select the receiving Admin.');
    if (form.actualcash !== '' && !validAmount(form.actualcash, true))
      return ElMessage.warning('Physical cash counted must be a nonnegative amount (up to 2 decimals).');

    const actual = form.actualcash === '' ? closeSummary.value.balance : form.actualcash;
    const recipient = form.mode === 'employee'
      ? recipients.value.find(item => Number(item.id) === Number(form.touserid))?.name || 'employee'
      : adminRecipients.value.find(item => Number(item.id) === Number(form.toadminid))?.name || 'Admin';
    try {
      await ElMessageBox.confirm(
        form.mode === 'employee'
          ? `Hand over ${money(actual)} to ${recipient} and close this session?`
          : `Transfer ${money(actual)} to ${recipient} and close this session?`,
        'Confirm Session Close',
        { type: 'warning', confirmButtonText: 'Close Session' }
      );
    } catch { return; }

    try {
      closingBusy.value = true;
      const url = form.mode === 'employee'
        ? `/employeefinance/admin/session/${session.value.id}/handover-and-clockout`
        : `/employeefinance/admin/session/${session.value.id}/close-to-admin-and-clockout`;
      await request({ url, method: 'post', data: {
        locationid: userStore.locationId,
        sessionid: session.value.id,
        ...(form.mode === 'employee' ? { touserid: form.touserid } : { toadminid: form.toadminid }),
        actualcash: form.actualcash,
        notes: form.notes
      }});
      handoverDialogOpen.value = false;
      ElMessage.success(form.mode === 'employee'
        ? 'Session closed; handover is pending confirmation.'
        : `Session closed; cash transferred to ${recipient}.`);
      await loadSession();
    } catch (error) {
      ElMessage.error(error?.response?.data?.message || error?.message || 'Unable to close session.');
    } finally {
      closingBusy.value = false;
    }
}

watch(() => closeSessionForm.value.mode, mode => {
    if (mode === 'employee') closeSessionForm.value.toadminid = null;
    else {
      closeSessionForm.value.touserid = null;
      if (adminRecipients.value.length === 1) closeSessionForm.value.toadminid = adminRecipients.value[0].id;
    }
});

function initials(name) {
    return String(name || 'E')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase();
}

function formatDateTime(value) {
    if (!value) return '—';

    return new Date(value).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
}

function formatDuration(item) {
    let hours = Number(item.totalWorkingHours || 0);

    if (!item.clockOut && item.clockIn) {
      hours = Math.max(
        0,
        (Date.now() - new Date(item.clockIn).getTime()) / 3600000
      );
    }

    const minutes = Math.round(hours * 60);

    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function money(value) {
    return Number(value || 0).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD'
    });
}

function openPointsReport() {
    router.push({
      name: 'EmployeeSessionPointsReport',
      params: {
        employeeId: route.params.employeeId,
        sessionId: route.params.sessionId
      }
    });
}

function openShiftReport() {
    router.push({
      name: 'EmployeeSessionShiftReport',
      params: {
        employeeId: route.params.employeeId,
        sessionId: route.params.sessionId
      }
    });
}

function openTicketOutReport() {
    router.push({
      name: 'EmployeeSessionTicketOutReport',
      params: {
        employeeId: route.params.employeeId,
        sessionId: route.params.sessionId
      }
    });
}

function openRaffleReport() {
    router.push({
      name: 'EmployeeSessionRaffleReport',
      params: {
        employeeId: route.params.employeeId,
        sessionId: route.params.sessionId
      }
    });
}

function openBonusReport() {
    router.push({
      name: 'EmployeeSessionBonusReport',
      params: {
        employeeId: route.params.employeeId,
        sessionId: route.params.sessionId
      }
    });
}

function openLuckyBirdReport() {
    router.push({
      name: 'EmployeeSessionLuckyBirdReport',
      params: {
        employeeId: route.params.employeeId,
        sessionId: route.params.sessionId
      }
    });
}

async function loadSession() {
    try {
      loading.value = true;

      const response = await getEmployeeSessionReport(
        Number(route.params.sessionId),
        userStore.locationId
      );

      session.value = response?.data || null;
    } catch (error) {
      console.error(error);

      ElMessage.error(
        error?.response?.data?.message ||
        error?.message ||
        'Unable to load session reports.'
      );
    } finally {
      loading.value = false;
    }
}

watch(
  () => refreshStore.key('employeeSessions'),
  () => loadSession()
);

onMounted(loadSession);
</script>
