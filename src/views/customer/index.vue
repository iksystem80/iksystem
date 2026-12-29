<template>
  <div class="app-container irfan-customer-index">
    <!-- ===================================================== -->
    <!-- HEADER -->
    <!-- ===================================================== -->
    <div class="page-header">
      <div>
        <h2 class="page-title">Customers</h2>
        <p>
          Manage customer profiles, status and loyalty points.
        </p>
      </div>
      <div class="header-actions">
        <el-button type="primary" class="action-button" @click="handleNewCustomer">
          <UserPlus size="14"/>
          <span>New Customer</span>
        </el-button>
        <el-button class="action-button" @click="drawer2 = true">
          <el-icon><Filter /></el-icon>
          <span>Filter</span>
        </el-button>
      </div>
    </div>
    <!-- ===================================================== -->
    <!-- SUMMARY / SEARCH -->
    <!-- ===================================================== -->
    <el-card shadow="never" class="toolbar-card">
      <div class="toolbar">
        <div class="number-count">
          <div class="count-icon">
            <el-icon><User /></el-icon>
          </div>
          <div>
            <div class="count-value">
              {{ totalCustomers }}
            </div>
            <div class="count-label">
              {{ totalCustomers === 1 ? 'Customer' : 'Customers' }}
            </div>
          </div>
        </div>
        <div class="toolbar-right">
          <el-input v-model="searchText" clearable placeholder="Search customers..." class="search-input">
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>

          <el-button :loading="loading"
                     @click="loadCustomers">
            <el-icon><Refresh /></el-icon>
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- ===================================================== -->
    <!-- DESKTOP TABLE -->
    <!-- CUSTOMER TABLE LIST IS KEPT THE SAME -->
    <!-- ===================================================== -->

    <el-card v-if="!useCustomerCardLayout"
             shadow="never"
             class="table-card app-table-card">
      <el-table v-loading="loading"
                :data="filteredCustomers"
                class="app-data-table is-compact"
                style="width: 100%; height: calc(100vh - 315px); min-height: 260px">
        <!-- Product Image -->
        <el-table-column label="" width="105">
          <template #default="{ row }">
            <el-image class="img-circle"
                      :src="row.avatar"
                      lazy
                      :preview-src-list="[row.avatar]"
                      fit="cover"
                      preview-teleported />
          </template>
        </el-table-column>

        <!-- First Name -->
        <el-table-column prop="firstname"
                         label="Name"
                         min-width="160">
          <template #default="{ row }">
            {{ row.firstname }} {{ row.lastname }}
          </template>
        </el-table-column>
        <!-- Phone -->
        <el-table-column prop="phone"
                         label="Phone"
                         min-width="120">
          <template #default="{ row }">
            {{ formatPhone(row.phone) || 'No phone' }}
          </template>
        </el-table-column>

        <!-- Date of Birth -->
        <el-table-column prop="dob"
                         label="Date of Birth"
                         min-width="120" />

        <!-- Date Registered -->
        <el-table-column prop="datecreated"
                         label="Registered On"
                         min-width="120" />

        <!-- Last Visit -->
        <el-table-column prop="lastvisited"
                         label="Last Visit On"
                         min-width="165" />

        <!-- Points -->
        <el-table-column prop="points"
                         label="Points"
                         min-width="110">
          <template #default="{ row }">
            <PointsBadge :points="row.points" />
          </template>
        </el-table-column>

        <!-- Verification Status -->
        <el-table-column label="Verification"
                         min-width="115">
          <template #default="{ row }">
            <VerificationBadge :status="verificationStatusLabel(row)"
                               :clickable="verificationStatusLabel(row) === 'Unverified'"
                               @click="verificationStatusLabel(row) === 'Unverified' && openVerification(row)" />
          </template>
        </el-table-column>

        <!-- Operations -->
        <el-table-column v-if="userStore.isOwnerOrAdmin" label="" width="110" align="center">
          <template #default="{ row }">
            <div class="customer-row-actions">
              <el-tooltip :content="row.isactive ? 'Active' : 'Inactive'"
                          placement="top">
                <el-button v-if="row.isactive"
                           link
                           type="success" class="action-icon-btn"
                           @click="handleStatus(row)">
                  <el-icon><CircleCheck /></el-icon>
                </el-button>

                <el-button v-else
                           link
                           type="danger" class="action-icon-btn"
                           @click="handleStatus(row)">
                  <el-icon><CircleClose /></el-icon>
                </el-button>
              </el-tooltip>
              <el-tooltip content="Edit" placement="top">
                <el-button link
                           class="action-icon-btn"
                           @click="handleEdit(row)">
                  <el-icon><Edit /></el-icon>
                </el-button>
              </el-tooltip>

              <el-tooltip content="Delete" placement="top">
                <el-button link
                           type="danger" class="action-icon-btn"
                           @click="handleDelete(row)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-tooltip>



            </div>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="!loading && filteredCustomers.length === 0"
                description="No customers found" />

      <div class="customer-pagination" v-if="totalCustomers > 0">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[25, 50, 100, 200]"
          :total="totalCustomers"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @current-change="loadCustomers"
          @size-change="handlePageSizeChange" />
      </div>
    </el-card>

    <!-- ===================================================== -->
    <!-- MOBILE -->
    <!-- ===================================================== -->

    <div v-else
         v-loading="loading"
         class="mobile-list">
      <el-card v-for="row in filteredCustomers"
               :key="row.id"
               shadow="never"
               class="customer-card">
        <div class="mobile-card-content">

          <!-- LEFT SIDE -->
          <div class="mobile-left">
            <el-image class="mobile-avatar"
                      :src="row.avatar"
                      lazy
                      :preview-src-list="[row.avatar]"
                      fit="cover"
                      preview-teleported />

            <div class="mobile-left-info">
              <div class="mobile-name">
                {{ row.firstname }} {{ row.lastname }}
              </div>

              <div class="mobile-phone">
                {{ formatPhone(row.phone) || 'No phone' }}
              </div>

              <div class="mobile-badges">
                <PointsBadge :points="row.points" />
              </div>
            </div>
          </div>

          <!-- RIGHT SIDE -->
          <div class="mobile-right">
            <div class="mobile-detail">
              <span class="detail-label">Registered</span>
              <span class="detail-value">
                {{ row.datecreated || '---' }}
              </span>
            </div>

            <div class="mobile-detail">
              <span class="detail-label">Last Visit</span>
              <span class="detail-value">
                {{ row.lastvisited || '---' }}
              </span>
            </div>
          </div>
        </div>

        <!-- ACTIONS -->
        <div class="mobile-actions">
          <div class="mobile-verification-action">
            <el-tooltip :content="verificationStatusLabel(row)" placement="top">
              <VerificationBadge :status="verificationStatusLabel(row)"
                                 :clickable="verificationStatusLabel(row) === 'Unverified'"
                                 icon-only
                                 @click="verificationStatusLabel(row) === 'Unverified' && openVerification(row)" />
            </el-tooltip>
          </div>

          <div v-if="userStore.isOwnerOrAdmin" class="mobile-action-buttons">
            <el-tooltip :content="row.isactive ? 'Active' : 'Inactive'"
                        placement="top">
              <el-button v-if="row.isactive"
                         link
                         type="success"
                         class="mobile-action-button"
                         @click="handleStatus(row)">
                <el-icon><CircleCheck /></el-icon>
              </el-button>

              <el-button v-else
                         link
                         type="danger"
                         class="mobile-action-button"
                         @click="handleStatus(row)">
                <el-icon><CircleClose /></el-icon>
              </el-button>
            </el-tooltip>

            <el-tooltip content="Edit" placement="top">
              <el-button link
                         class="mobile-action-button"
                         @click="handleEdit(row)">
                <el-icon><Edit /></el-icon>
              </el-button>
            </el-tooltip>

            <el-tooltip content="Delete" placement="top">
              <el-button link
                         type="danger"
                         class="mobile-action-button"
                         @click="handleDelete(row)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </el-tooltip>
          </div>
        </div>
      </el-card>

      <el-empty v-if="!loading && filteredCustomers.length === 0"
                description="No customers found" />
    </div>

    <div class="customer-pagination" v-if="useCustomerCardLayout && totalCustomers > 0">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[25, 50, 100, 200]"
        :total="totalCustomers"
        layout="prev, pager, next, sizes"
        background
        @current-change="loadCustomers"
        @size-change="handlePageSizeChange" />
    </div>


    <!-- ===================================================== -->
    <!-- PHONE VERIFICATION -->
    <!-- ===================================================== -->

    <el-dialog v-model="verificationDialogVisible"
               width="760px"
               class="customer-verification-dialog modern-verification-dialog"
               :close-on-click-modal="false"
               :show-close="false">
      <div v-if="verificationCustomer" class="verification-shell">
        <div class="verification-visual">
          <img :src="verificationIllustration"
               alt="Phone verification"
               class="verification-illustration">

          <div class="verification-visual-copy">
            <div class="verification-visual-title">
              {{ verificationCodeSent ? 'Verification code sent' : 'Phone verification required' }}
            </div>

            <div class="verification-visual-text">
              <template v-if="verificationCodeSent">
                Enter the 6-digit code sent to
                <strong>{{ formatPhone(verificationCustomer.phone) }}</strong>.
              </template>

              <template v-else>
                Send a verification code to activate
                <strong>
                  {{ verificationCustomer.firstname }}
                  {{ verificationCustomer.lastname }}
                </strong>.
              </template>
            </div>
          </div>
        </div>

        <div class="verification-panel">
          <div class="verification-panel-heading">
            <div class="verification-panel-icon">
              <el-icon><Lock /></el-icon>
            </div>

            <div>
              <h3>Verify Customer Phone</h3>
              <p v-if="verificationCodeSent">
                Enter the 6-digit code sent to the customer's phone.
              </p>
              <p v-else>
                Send a verification code when you're ready.
              </p>
            </div>
          </div>

          <div v-if="verificationCodeSent" class="otp-section">
            <label>Verification Code</label>

            <div class="otp-inputs" @paste.prevent="handleOtpPaste">
              <el-input v-for="(_, index) in verificationDigits"
                        :key="index"
                        :ref="el => setOtpRef(el, index)"
                        v-model="verificationDigits[index]"
                        maxlength="1"
                        inputmode="numeric"
                        autocomplete="one-time-code"
                        class="otp-input"
                        @input="handleOtpInput(index)"
                        @keydown.backspace="handleOtpBackspace(index)"
                        @keyup.enter="verifyCustomerPhone" />
            </div>

            <div class="verification-resend">
              <span>Didn't receive the code?</span>
              <el-button link
                         type="primary"
                         :loading="sendingCode"
                         @click="sendVerificationCode">
                Resend Code
              </el-button>
            </div>
          </div>

          <div v-else class="verification-send-state">
            <el-icon><Phone /></el-icon>
            <span>
              Ready to send a 6-digit verification code to
              {{ formatPhone(verificationCustomer.phone) }}.
            </span>
          </div>

          <div class="verification-primary-action">
            <el-button v-if="verificationCodeSent"
                       type="primary"
                       size="large"
                       :loading="verifyingCode"
                       :disabled="verificationCode.length !== 6"
                       @click="verifyCustomerPhone">
              <el-icon v-if="!verifyingCode"><Check /></el-icon>
              Verify & Activate
            </el-button>

            <el-button v-else
                       type="primary"
                       size="large"
                       :loading="sendingCode"
                       @click="sendVerificationCode">
              Send Verification Code
            </el-button>
          </div>

          <div class="verification-secondary-actions">
            <el-button type="warning"
                       plain
                       :loading="bypassingVerification"
                       @click="bypassCustomerVerification">
              Bypass Verification
            </el-button>

            <el-button @click="closeVerificationDialog">
              Finish Later
            </el-button>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- ===================================================== -->
    <!-- FILTER DRAWER -->
    <!-- ===================================================== -->

    <el-drawer v-model="drawer2"
               direction="rtl"
               size="380px">
      <template #header>
        <div class="drawer-header">
          <div class="drawer-icon">
            <el-icon><Filter /></el-icon>
          </div>

          <div>
            <div class="drawer-title">Filter Customers</div>
            <div class="drawer-subtitle">
              Filter customers by status, verification and points.
            </div>
          </div>
        </div>
      </template>

      <div class="filter-section">
        <div class="filter-label">Customer Status</div>

        <el-radio-group v-model="radiostatus"
                        class="status-options">
          <el-radio-button value="all">
            All
          </el-radio-button>

          <el-radio-button value="1">
            Active
          </el-radio-button>

          <el-radio-button value="0">
            Inactive
          </el-radio-button>
        </el-radio-group>
      </div>

      <div class="filter-section" style="margin-top:20px;">
        <div class="filter-label">Verification Status</div>

        <el-radio-group v-model="verificationFilter"
                        class="status-options verification-status-options">
          <el-radio-button value="all">
            All
          </el-radio-button>

          <el-radio-button value="bypass">
            Bypass
          </el-radio-button>
          <el-radio-button value="verified">
            Verified
          </el-radio-button>

          <el-radio-button value="unverified">
            Unverified
          </el-radio-button>

        </el-radio-group>
      </div>

      <div class="filter-section points-filter-section">
        <div class="filter-label">Customer Points</div>
        <el-checkbox-group v-model="selectedPoints" class="points-filter-options">
          <el-checkbox v-for="points in availablePoints"
                       :key="points"
                       :value="points"
                       border>
            {{ points }}
          </el-checkbox>
        </el-checkbox-group>
        <div v-if="!availablePoints.length" class="points-filter-empty">
          No point values available.
        </div>
      </div>

      <!-- Bulk point changes affect every matching customer at this location,
           independently of table pagination and the filters above. -->
      <div class="filter-section bulk-points-section">
        <div class="filter-label">Bulk Update Points</div>
        <div class="bulk-points-help">Replace the current points for all customers with the selected values at this location.</div>
        <div class="bulk-points-field-label">Current Points</div>
        <el-select v-model="bulkFromPoints"
                   multiple
                   collapse-tags
                   collapse-tags-tooltip
                   clearable
                   placeholder="Select current points"
                   class="bulk-points-input"
                   :disabled="bulkUpdating">
          <el-option v-for="points in availablePoints"
                     :key="points"
                     :label="String(points)"
                     :value="points" />
        </el-select>
        <div class="bulk-points-field-label">New Points</div>
        <el-input-number v-model="bulkToPoints"
                         :min="0"
                         :max="999999999"
                         :step="1"
                         :precision="0"
                         :controls="false"
                         class="bulk-points-input"
                         :disabled="bulkUpdating" />
        <el-button type="primary"
                   class="bulk-points-button"
                   :loading="bulkUpdating"
                   :disabled="!bulkFromPoints.length || !Number.isSafeInteger(bulkToPoints) || bulkToPoints < 0 || bulkFromPoints.includes(bulkToPoints) && bulkFromPoints.length === 1"
                   @click="confirmBulkPointsUpdate">
          Preview &amp; Update
        </el-button>
      </div>

      <template #footer>
        <div class="drawer-footer">
          <el-button @click="clearFilters">
            Clear
          </el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import {computed,onBeforeUnmount,onMounted,ref,watch} from 'vue';
import { ElMessage,ElMessageBox } from 'element-plus';
import { UserPlus } from '@lucide/vue'
import { useRouter } from 'vue-router';
import { useUserStore } from '@/store/modules/user';
import { useAppStore } from '@/store/modules/app';
import { deletecustomer,updatestatus} from '@/api/customer';
import request from '@/utils/request';
import { sendcustomerverification,verifycustomerverification,bypasscustomerverification } from '@/api/customerverification';
import { formatPhone } from '@/utils/phone';
import verificationIllustration from '@/assets/phone-verification.png';
import PointsBadge from '@/components/pointsbadge/index.vue';
import VerificationBadge from '@/components/verificationbadge/index.vue';

// ============================================================
// STORES / ROUTER
// ============================================================

const appStore = useAppStore();
const userStore = useUserStore();
const router = useRouter();

const device = computed(() => appStore.device);

// Customer list uses card layout on phones and iPads/tablets.
// Pointer detection prevents normal desktop/laptop screens from being
// treated as tablets purely because of their viewport width.
const tabletMediaQuery =
            typeof window !== 'undefined'
              ? window.matchMedia('(max-width: 1366px) and (pointer: coarse)')
              : null;

const isTabletViewport = ref(
            tabletMediaQuery?.matches ?? false
);

const useCustomerCardLayout = computed(
            () => device.value === 'mobile' || isTabletViewport.value
);

function handleTabletMediaChange(event) {
            isTabletViewport.value = event.matches;
}

// ============================================================
// STATE
// ============================================================

const customersData = ref([]);
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(50);
const totalCustomers = ref(0);
let latestRequest = 0;
let searchTimer;

const drawer2 = ref(false);
const searchText = ref('');

const radiostatus = ref('all');
const verificationFilter = ref('all');
const selectedPoints = ref([]);
const availablePoints = ref([]);
const bulkFromPoints = ref([]);
const bulkToPoints = ref(null);
const bulkUpdating = ref(false);

// ============================================================
// PHONE VERIFICATION
// ============================================================

const verificationDialogVisible = ref(false);
const verificationCustomer = ref(null);
const verificationCode = ref('');
const verificationDigits = ref(['', '', '', '', '', '']);
const otpInputRefs = ref([]);
const verificationCodeSent = ref(false);
const sendingCode = ref(false);
const verifyingCode = ref(false);
const bypassingVerification = ref(false);

function verificationStatusLabel(row) {
  if (row?.phoneverified === true) {
    return 'Verified';
  }

  if (String(row?.verificationmethod || '').trim().toLowerCase() === 'bypass') {
    return 'Bypass';
  }
  return 'Unverified';
}

// ============================================================
// FILTERED CUSTOMERS
// ============================================================

const filteredCustomers = computed(() => customersData.value);

function handlePageSizeChange() {
  currentPage.value = 1;
  loadCustomers();
}

watch([radiostatus, verificationFilter, selectedPoints], () => {
  currentPage.value = 1;
  loadCustomers();
});

watch(searchText, () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    currentPage.value = 1;
    loadCustomers();
  }, 300);
});

// ============================================================
// LOAD CUSTOMERS
// ============================================================

async function loadCustomers() {
  const requestId = ++latestRequest;
  const locationid = userStore.locationId;

  if (!locationid) {
    customersData.value = [];
    totalCustomers.value = 0;
    return;
  }

  loading.value = true;

  try {
    const response = await request({
      url: '/customer/getall',
      method: 'get',
      params: {
        locationid,
        page: currentPage.value,
        pageSize: pageSize.value,
        search: searchText.value.trim(),
        status: radiostatus.value,
        verification: verificationFilter.value,
        points: selectedPoints.value.join(',')
      }
    });

    if (requestId !== latestRequest) return;

    customersData.value =
      Array.isArray(response.data)
        ? response.data
        : [];
    totalCustomers.value = Number(response.pagination?.total || 0);
    availablePoints.value = Array.isArray(response.pointOptions)
      ? response.pointOptions.map(Number).filter(Number.isFinite)
      : [];
  } catch (error) {
    if (requestId !== latestRequest) return;
    console.error('Failed to load customers:', error);

    ElMessage.error(error?.message || 'Failed to load customers');

    customersData.value = [];
    totalCustomers.value = 0;
  } finally {
    if (requestId === latestRequest) loading.value = false;
  }
}

// ============================================================
// NEW CUSTOMER
// ============================================================

function handleNewCustomer() {
  router.push({ path: '/newcustomer/index' });
}

// ============================================================
// EDIT CUSTOMER
// ============================================================

function handleEdit(row) {
  router.push({ name: 'Profile', params: { id: row.id } });
}

// ============================================================
// STATUS
// ============================================================

async function handleStatus(row) {
  try {
    await updatestatus(row.id);

    ElMessage.success(
      'Customer status updated successfully'
    );

    await loadCustomers();
  } catch (error) {
    console.error(error);
  }
}

// ============================================================
// PHONE VERIFICATION
// ============================================================

function needsPhoneVerification(row) {
  return verificationStatusLabel(row) === 'Unverified';
}

function setOtpRef(el, index) {
  if (el) {
    otpInputRefs.value[index] = el;
  }
}

function syncVerificationCode() {
  verificationCode.value = verificationDigits.value.join('');
}

function resetVerificationCode() {
  verificationDigits.value = ['', '', '', '', '', ''];
  verificationCode.value = '';
}

function focusOtp(index) {
  const target = otpInputRefs.value[index];

  if (target?.focus) {
    target.focus();
  }
}

function handleOtpInput(index) {
  const raw =
    String(verificationDigits.value[index] || '');

  verificationDigits.value[index] =
    raw.replace(/\D/g, '').slice(-1);

  syncVerificationCode();

  if (
    verificationDigits.value[index] &&
    index < 5
  ) {
    focusOtp(index + 1);
  }
}

function handleOtpBackspace(index) {
  if (
    !verificationDigits.value[index] &&
    index > 0
  ) {
    verificationDigits.value[index - 1] = '';
    syncVerificationCode();
    focusOtp(index - 1);
  }
}

function handleOtpPaste(event) {
  const digits =
    String(
      event?.clipboardData?.getData('text') || ''
    )
      .replace(/\D/g, '')
      .slice(0, 6)
      .split('');

  if (!digits.length) {
    return;
  }

  verificationDigits.value =
    Array.from(
      { length: 6 },
      (_, index) => digits[index] || ''
    );

  syncVerificationCode();
  focusOtp(Math.min(digits.length, 6) - 1);
}

function openVerification(row) {
            verificationCustomer.value = row;
            resetVerificationCode();
            verificationCodeSent.value = false;
            verificationDialogVisible.value = true;
}

function closeVerificationDialog() {
            verificationDialogVisible.value = false;
            verificationCustomer.value = null;
            verificationCodeSent.value = false;
            resetVerificationCode();
}

async function sendVerificationCode() {
  if (!verificationCustomer.value?.id) {
    return;
  }

  try {
    sendingCode.value = true;

    const response =
      await sendcustomerverification({
        customerId:
          verificationCustomer.value.id
      });

    if (!response?.success) {
      throw new Error(
        response?.message ||
        'Unable to send verification code.'
      );
    }

    verificationCodeSent.value = true;
    resetVerificationCode();

    ElMessage.success(
      response.message ||
      'Verification code sent.'
    );
  } catch (error) {
    console.error(
      'Send verification code error:',
      error
    );

    ElMessage.error(
      error?.response?.data?.message ||
      error?.message ||
      'Unable to send verification code.'
    );
  } finally {
    sendingCode.value = false;
  }
}

async function verifyCustomerPhone() {
  if (
    !verificationCustomer.value?.id ||
    verificationCode.value.trim().length !== 6
  ) {
    return;
  }

  try {
    verifyingCode.value = true;

    const response =
      await verifycustomerverification({
        customerId:
          verificationCustomer.value.id,
        code:
          verificationCode.value.trim()
      });

    if (!response?.success) {
      throw new Error(
        response?.message ||
        'Unable to verify phone number.'
      );
    }

    ElMessage.success(
      'Phone verified. Customer is now active.'
    );

    closeVerificationDialog();
    await loadCustomers();
  } catch (error) {
    console.error(
      'Verify customer phone error:',
      error
    );

    ElMessage.error(
      error?.response?.data?.message ||
      error?.message ||
      'Invalid verification code.'
    );
  } finally {
    verifyingCode.value = false;
  }
}

async function bypassCustomerVerification() {
  if (!verificationCustomer.value?.id) {
    return;
  }

  try {
    bypassingVerification.value = true;

    const response =
      await bypasscustomerverification({
        customerId:
          verificationCustomer.value.id
      });

    if (!response?.success) {
      throw new Error(
        response?.message ||
        'Verification bypass was not allowed.'
      );
    }

    ElMessage.success(
      'Verification bypassed. Customer is now active.'
    );

    closeVerificationDialog();
    await loadCustomers();
  } catch (error) {
    console.error(
      'Bypass customer verification error:',
      error
    );

    ElMessage.error(
      error?.response?.data?.message ||
      error?.message ||
      'You are not authorized to bypass verification.'
    );
  } finally {
    bypassingVerification.value = false;
  }
}

// ============================================================
// DELETE
// ============================================================

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(
      `Delete ${row.firstname} ${row.lastname}?`,
      'Delete Customer',
      {
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }
    );

    await deletecustomer(row.id);

    ElMessage.success(
      'Customer deleted successfully'
    );

    await loadCustomers();
  } catch (error) {
    // User cancelled dialog
    console.error(error);
  }
}

// ============================================================
// BULK UPDATE CUSTOMER POINTS
// ============================================================

async function confirmBulkPointsUpdate() {
  const locationid = Number(userStore.locationId);
  const fromPoints = [...new Set(bulkFromPoints.value)].sort((a, b) => a - b);
  const toPoints = Number(bulkToPoints.value);
  if (!Number.isSafeInteger(locationid) || locationid <= 0 || !fromPoints.length ||
      fromPoints.some(p => !Number.isFinite(p) || p < 0) ||
      bulkToPoints.value === null || !Number.isSafeInteger(toPoints) || toPoints < 0 || toPoints > 999999999) {
    ElMessage.warning('Select current point values and enter valid new points.');
    return;
  }
  if (fromPoints.length === 1 && fromPoints[0] === toPoints) {
    ElMessage.warning('Current and new points are the same.');
    return;
  }
  bulkUpdating.value = true;
  try {
    const preview = await request({
      url: '/customer/bulkpoints/preview',
      method: 'get',
      params: { locationid, fromPoints: fromPoints.join(','), toPoints }
    });
    const count = Number(preview.data?.count || 0);
    if (!count) {
      ElMessage.info('No customers need a points change.');
      return;
    }
    await ElMessageBox.confirm(
      `Change ${count} customer${count === 1 ? '' : 's'} from ${fromPoints.join(', ')} points to ${toPoints} points? This updates all matching customers at the current location, not just the visible page.`,
      'Confirm Bulk Points Update',
      { confirmButtonText: 'Update Points', cancelButtonText: 'Cancel', type: 'warning' }
    );
    // Check again on the server. Update only customers whose points still match.
    const response = await request({
      url: '/customer/bulkpoints',
      method: 'post',
      data: { locationid, fromPoints, toPoints }
    });
    const updated = Number(response.data?.updated || 0);
    ElMessage.success(`${updated} customer${updated === 1 ? '' : 's'} updated successfully.`);
    bulkFromPoints.value = [];
    bulkToPoints.value = null;
    currentPage.value = 1;
    await loadCustomers();
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      console.error('Bulk points update failed:', error);
      ElMessage.error(error?.message || 'Unable to update customer points.');
    }
  } finally {
    bulkUpdating.value = false;
  }
}

// ============================================================
// FILTER
// ============================================================

function clearFilters() {
  radiostatus.value = 'all';
  verificationFilter.value = 'all';
  selectedPoints.value = [];
  drawer2.value = false;
}

// ============================================================
// LOCATION CHANGE
// ============================================================

watch(
  () => userStore.locationId,
  newLocation => {
    currentPage.value = 1;
    if (newLocation) {
      loadCustomers();
    } else {
      latestRequest++;
      customersData.value = [];
      totalCustomers.value = 0;
      availablePoints.value = [];
      selectedPoints.value = [];
      bulkFromPoints.value = [];
      bulkToPoints.value = null;
      loading.value = false;
    }
  }
);

// ============================================================
// MOUNT
// ============================================================

onMounted(() => {
  tabletMediaQuery?.addEventListener?.(
    'change',
    handleTabletMediaChange
  );

  loadCustomers();
});

onBeforeUnmount(() => {
  latestRequest++;
  clearTimeout(searchTimer);
  tabletMediaQuery?.removeEventListener?.(
    'change',
    handleTabletMediaChange
  );
});
</script>

<style scoped>
.bulk-points-section {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--el-border-color-lighter);
}
.bulk-points-help {
  color: var(--el-text-color-secondary);
  font-size: 12px;
  line-height: 1.5;
  margin: 7px 0 14px;
}
.bulk-points-field-label {
  margin: 12px 0 7px;
  font-size: 12px;
  font-weight: 600;
  color: var(--el-text-color-regular);
}
.bulk-points-input, .bulk-points-button { width: 100%; }
.bulk-points-button { margin-top: 16px; }
.points-filter-section { margin-top: 20px; }
.points-filter-options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 8px;
}
.points-filter-options :deep(.el-checkbox.is-bordered) {
  margin: 0;
  width: 100%;
  min-width: 0;
  padding: 0 9px;
  justify-content: center;
}
.points-filter-options :deep(.el-checkbox__label) { padding-left: 6px; }
.points-filter-empty { margin-top: 8px; color: var(--el-text-color-secondary); font-size: 12px; }
.customer-pagination {
  display: flex;
  justify-content: flex-end;
  padding: 16px 4px;
  overflow-x: auto;
}
@media (max-width: 768px) {
  .customer-pagination { justify-content: center; }
}
</style>

