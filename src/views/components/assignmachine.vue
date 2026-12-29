<template>
  <div class="assign-machine-page">
    <!-- =========================================
         MAIN CONTENT
    ========================================== -->
    <main class="content">
      <!-- =======================================
             PROFILE HERO
        ======================================== -->
      <section class="profile-card" :class="{ 'match-rule-blocked': matchRuleBlocked }">
        <div class="profile-photo-area">
          <div v-if="!cameraStart" class="photo-wrapper">
            <img :src="customer.avatar" class="customer-photo" alt="Customer photo" />
          </div>
          <CameraApp v-if="cameraStart" ref="cameraRef" @captured="handleCapturedImage" shape="rectangle" />
        </div>
        <div class="profile-main">
          <div class="profile-heading">
            <div>
              <h2>
                {{ customer.fullname }}
              </h2>
              <p>
                {{ formatPhone(customer.phone) }}
              </p>
            </div>

            <div class="desktop-match-point">
              <span class="match-point-label">Match Point</span>
              <PointsBadge :points="matchPoints" />
            </div>
          </div>
          <el-alert v-if="matchRuleBlocked"
                    class="match-rule-blocked-alert"
                    :title="matchRuleMessage"
                    type="warning"
                    :closable="false"
                    show-icon />

          <div v-if="!matchRuleBlocked" style="margin-top:25px">
            <el-form ref="pointFormRef" :model="pointForm" :rules="formRules" label-position="top" class="point-form">
              <div class="mobile-match-point">
                <span class="match-point-label">Match Point</span>
                <PointsBadge :points="matchPoints" />
              </div>

              <el-row :gutter="16">
                <!-- Machine Number -->
                <el-col :xs="24" :sm="12">
                  <el-form-item label="Machine #" prop="machinenumber">
                    <el-input v-model="pointForm.machinenumber" placeholder="Enter machine number" clearable :disabled="matchRuleBlocked || eligibilityLoading" @change="getmachine">
                      <template #prefix>
                        <el-icon>
                          <Monitor />
                        </el-icon>
                      </template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="Match Points" prop="selectedmatchamount">
                    <el-input v-model="pointForm.selectedmatchamount"
                              type="number"
                              min="0"
                              :max="matchPoints"
                              step="1"
                              placeholder="Enter Match Points"
                              :disabled="matchRuleBlocked || eligibilityLoading">
                      <template #prefix>
                        <el-icon><Coin /></el-icon>
                      </template>
                    </el-input>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </div>

        </div>
      </section>

      <!-- =======================================
         VIP STATUS  v-if="customer.isVip"
        ======================================== -->
      <section v-if="!matchRuleBlocked"
               class="vip-status"
               :class="{ verified: photoTaken }">

        <div class="status-icon">
          <el-icon v-if="photoTaken">
            <CircleCheck />
          </el-icon>

          <el-icon v-else>
            <WarningFilled />
          </el-icon>

        </div>
        <div class="status-content">
          <h3>{{photoTaken ? 'Photo verification complete' : 'Photo verification required'}}</h3>

          <p v-if="!photoTaken">
            This VIP customer must have a current photo
            before a machine can be assigned.
          </p>
          <p v-else>
            Customer photo has been successfully verified.
            You can now assign a machine.
            Veiw Photo
          </p>

        </div>

        <el-button v-if="!photoTaken" type="warning" @click="takePhoto" :disabled="matchRuleBlocked || eligibilityLoading">
          <!--<el-icon><Camera /></el-icon>-->
          Take Customer Photo
        </el-button>
        <el-image class="img-circle" v-if="photoTaken"
                  :src="tempImage"
                  :preview-src-list="[tempImage]"
                  fit="cover"
                  preview-teleported />
      </section>

      <!-- =======================================
             TWO COLUMN AREA
        ======================================== -->
      <div v-if="!matchRuleBlocked" class="dashboard-grid">
        <!-- LEFT -->
        <div class="left-column">
          <!-- COMMENTS -->
          <section class="section-card1">
            <el-input v-model="comments"
                      type="textarea"
                      :rows="4"
                      resize="none"
                      placeholder="Add notes about this customer..."
                      class="comments" />

          </section>

          <!-- QUICK INFO -->
          <section class="quick-card">
            <div class="quick-header">
              <span>Customer Status</span>
              <span class="online-dot"></span>
            </div>

            <div class="quick-status">
              Active
            </div>

            <p>
              Customer is eligible for machine
              assignment after photo verification.
            </p>

          </section>
        </div>

        <!-- VISITS -->
        <section class="section-card">

          <div class="section-header">

            <div>
              <span class="section-kicker">
                ACTIVITY
              </span>

              <!--<h3>
                            Customer History
                        </h3>-->
            </div>

            <el-icon class="history-icon">
              <Clock />
            </el-icon>

          </div>

          <div class="stats-list">

            <div class="history-item">

              <div class="history-icon-box purple">
                <el-icon>
                  <Calendar />
                </el-icon>
              </div>

              <div>
                <span>
                  Total Visits
                </span>

                <strong>
                  {{ customer.totalVisits }}
                </strong>
              </div>

            </div>

            <div class="history-item">

              <div class="history-icon-box blue">
                <el-icon>
                  <Timer />
                </el-icon>
              </div>

              <div>
                <span>
                  Last Visit
                </span>

                <strong>
                  {{ customer.lastVisit }}
                </strong>
              </div>

            </div>

            <div class="history-item">

              <div class="history-icon-box green">
                <el-icon>
                  <User />
                </el-icon>
              </div>

              <div>
                <span>
                  Registered
                </span>

                <strong>
                  {{ customer.registrationDate }}
                </strong>
              </div>

            </div>

          </div>

        </section>

      </div>

    </main>

    <!-- =========================================
         MOBILE / BOTTOM ACTION BAR
    ========================================== -->
    <footer class="action-bar">

      <div class="action-summary">
        <span>Machine</span>
        <strong>
          {{ pointForm.machinenumber ? pointForm.machinenumber : '' }}
          {{ pointForm.machinid }}
        </strong>
      </div>
      <div class="action-summary">
        <span>Match Points</span>
        <strong>
          {{ pointForm.selectedmatchamount === null || pointForm.selectedmatchamount === '' ? '—' : pointForm.selectedmatchamount }}
        </strong>
      </div>
      <div class="action-buttons">

        <el-button size="large"
                   @click="closePage">
          Cancel
        </el-button>

        <el-button type="primary"
                   size="large"
                   :loading="loading"
                   :disabled="!photoTaken || matchRuleBlocked || eligibilityLoading"
                   @click="assignMachine">
          <el-icon>
            <Check />
          </el-icon>
          Assign Machine
        </el-button>

      </div>

    </footer>

  </div>
</template>

<script setup>
import { reactive, ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store/modules/user';
import { formatPhone } from '@/utils/phone';
import { Coin } from '@element-plus/icons-vue';
import CameraApp from '@/components/mycamera';
import PointsBadge from '@/components/pointsbadge/index.vue';
import { getmachinebynumber } from '@/api/machine';
import { saveassignmachine } from '@/api/customer';
import { printMachineReceipts } from '@/utils/receiptprinting';
import { getMatchEligibility, matchEligibilityMessage } from '@/utils/matchrules';

const userStore = useUserStore(); const locationid = userStore.locationId; const comments = ref('');
const photoTaken = ref(false);
const cameraStart = ref(false);
const cameraRef = ref(null);

const defaultForm = {
        checkinid: null,
        customerid: null,
        machineid: null,
        machinenumber: null,
        selectedmatchamount: null,
        assignedby: userStore.userId,
        locationid: userStore.locationId
};
const pointForm = reactive({
        ...defaultForm
});
const pointFormRef = ref(null);
const capturedImage = ref(null);
const tempImage = ref(null);
const loading = ref(false);
const eligibilityLoading = ref(false);
const matchEligibility = ref(null);
const matchRuleBlocked = computed(() =>
      Boolean(matchEligibility.value?.ruleEnabled && !matchEligibility.value?.eligible)
);
const matchRuleMessage = computed(() =>
      matchEligibilityMessage(matchEligibility.value)
);
const emit = defineEmits(['closed']);

const formRules = {
        machinenumber: [
          { required: true, message: 'machine number is required', trigger: 'blur' }
        ],
        selectedmatchamount: [
          {
            validator: (_rule, value, callback) => {
              if (value === null || value === undefined || String(value).trim() === '') {
                return callback(new Error('Enter Match Points (0 is allowed).'));
              }
              const number = Number(value);
              if (!Number.isSafeInteger(number) || number < 0 || number > matchPoints.value) {
                return callback(new Error(`Match Points must be between 0 and ${matchPoints.value}.`));
              }
              callback();
            },
            trigger: ['blur', 'change']
          }
        ]
};
/* =========================================
             Customer
          ========================================= */

const props = defineProps({
        customer: {
          type: Object,
          required: true
        }
});

const matchPoints = computed(() => {
        const value = props.customer?.matchPoints ?? props.customer?.points ?? 0;
        const number = Number(value);
        return Number.isFinite(number) ? Math.max(0, number) : 0;
});

// Only use the selection from this check-in; never reuse a prior visit's amount.
watch(
  () => [props.customer?.checkinid, props.customer?.selectedMatchAmount],
  () => {
    const value = props.customer?.selectedMatchAmount;
    pointForm.selectedmatchamount = value === null || value === undefined || value === ''
      ? null
      : String(value);
  },
  { immediate: true }
);

function handleCapturedImage(image) {
        capturedImage.value = image;

        if (tempImage.value) {
          URL.revokeObjectURL(tempImage.value);
        }
        tempImage.value = URL.createObjectURL(image);

        cameraStart.value = false;
        photoTaken.value = true;
}

/* =========================================
             Computed
          ========================================= */

// const machineLocked = computed(() => {
//     return customer.value.isVip &&
//         !photoTaken.value
// })

// const canSetMachine = computed(() => {

//     if (!selectedMachine.value) {
//         return false
//     }

//     if (
//         customer.value.isVip &&
//         !photoTaken.value
//     ) {
//         return false
//     }

//     return true
// })

/* =========================================
             Methods
          ========================================= */

async function refreshMatchEligibility() {
        if (!props.customer?.id || !userStore.locationId) {
          matchEligibility.value = null;
          return true;
        }

        try {
          eligibilityLoading.value = true;

          matchEligibility.value = await getMatchEligibility(
            props.customer.id,
            userStore.locationId
          );

          return !matchRuleBlocked.value;
        } catch (error) {
          console.error('Match eligibility check failed:', error);
          ElMessage.error('Unable to verify Match eligibility.');
          return false;
        } finally {
          eligibilityLoading.value = false;
        }
}

onMounted(() => {
        refreshMatchEligibility();
});

const takePhoto = async () => {
        if (cameraStart.value) return;
        cameraStart.value = true;
        await nextTick();
        // Start the live camera immediately; no second tap inside CameraApp.
        if (!cameraRef.value) {
          cameraStart.value = false;
          ElMessage.error('Camera could not be initialized.');
          return;
        }
        try {
          await cameraRef.value.startCamera();
        } catch (error) {
          console.error('Unable to start customer camera:', error);
          cameraStart.value = false;
          ElMessage.error('Unable to start camera. Please check camera permissions.');
        }
};

async function getmachine() {
        console.log('locaton id: ' + locationid);
        // Save new session
        if (!pointForm.machinenumber) {
          pointForm.machineid = 0;
          return;
        }
        const response = await getmachinebynumber(pointForm.machinenumber, locationid);
        console.log(response);

        if (!response) {
          pointForm.machineid = 0;
          throw new Error('Error while saving new reading');
        }
        if (response?.data?.id) {
          pointForm.machineid = response.data.id;
          // alert('point machine id:' + pointForm.machineid)
        } else {
          console.log('else');
          ElMessage({ message: 'machine not found', type: 'error' });
          pointForm.machineid = 0;
          pointForm.machinenumber=''
        }
}

async function assignMachine() {
        if (!pointFormRef.value) {
          return;
        }

        try {
          const eligible = await refreshMatchEligibility();

          if (!eligible) {
            ElMessage.warning(matchRuleMessage.value || 'Customer is not eligible for Match.');
            return;
          }

          // Validate form
          const valid = await pointFormRef.value.validate();

          if (!valid) {
            return;
          }

          // Check captured image
          if (!capturedImage.value) {
            ElMessage.warning('Please capture a customer photo with machine.');
            return;
          }

          loading.value = true;

          /**
               * Create a new File with customer name
               */
          const fileName = `${pointForm.fullname}${pointForm.machineid}.png`;

          const imageFile = new File(
            [capturedImage.value],
            fileName,
            {
              type: capturedImage.value.type || 'image/png'
            }
          );

          pointForm.locationid = userStore.locationId;
          pointForm.customerid = props.customer.id;
          pointForm.checkinid = props.customer.checkinid;
          pointForm.selectedmatchamount = Number(pointForm.selectedmatchamount);
          /**
               * Create FormData
               */
          const formData = new FormData();

          formData.append('image', imageFile);

          formData.append('customer', JSON.stringify(pointForm));

          /**
               * Send request
               */
          const response = await saveassignmachine(formData);

          if (!response) {
            throw new Error('Upload failed');
          }

          console.log('Server response:', response);

          ElMessage({
            message: 'Machine assigned successfully.',
            type: 'success'
          });

          // The server returns only receipts enabled for this customer's location.
          // Printing happens only after the assignment was committed successfully.
          const receipts = response?.data?.receipts ?? response?.data?.data?.receipts ?? [];
          if (Array.isArray(receipts) && receipts.length) {
            try {
              await printMachineReceipts(receipts);
            } catch (printError) {
              console.error('Receipt printing could not start:', printError);
              ElMessage.warning({
                message: printError?.code === 'PAIRING_REQUIRED'
                  ? 'Machine assigned. Printer not paired: open Settings > Printer Setup on this PC.'
                  : `Machine assigned, but receipt printing failed: ${printError?.message || 'Check the printer or IK Print Agent.'}`,
                duration: 6500
              });
            }
          }

          // Reset form after successful submission
          cameraRef.value?.stopCamera();
          emit('closed');
        } catch (error) {
          console.error('Error uploading file:', error);

          ElMessage({
            message: error.message || 'Error uploading customer.',
            type: 'error'
          });
        } finally {
          loading.value = false;
        }
}

const closePage = () => {
        emit('closed');
        cameraRef.value?.stopCamera();
};

onBeforeUnmount(() => {
        emit('closed');
        cameraRef.value?.stopCamera();
});
</script>


<style scoped>
/* Compact spacing only for Machine # and Match Points fields. */
.point-form :deep(.el-form-item) {
  --el-form-item-margin-bottom: 10px;
  margin-bottom: var(--el-form-item-margin-bottom);
}

.desktop-match-point {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}

.match-point-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--el-text-color-secondary);
}

.mobile-match-point {
  display: none;
}

@media (max-width: 767px) {
  .desktop-match-point {
    display: none;
  }

  .mobile-match-point {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
  }
}
</style>
