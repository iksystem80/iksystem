<template>
  <div class="app-container">
    <!-- Header -->
    <div class="page-header">
      <div class="header-left">
        <el-button circle class="back-button" @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <div>
          <h2 class="page-title">
            {{ company?.name || 'Company' }}
          </h2>
          <div class="page-subtitle">
            {{ company?.code || '' }}
            <el-tag
              v-if="company"
              size="small"
              :type="
                company.isSuspended
                  ? 'warning'
                  : company.isActive
                    ? 'success'
                    : 'danger'
              "
            >
              {{
                company.isSuspended
                  ? 'Suspended'
                  : company.isActive
                    ? 'Active'
                    : 'Inactive'
              }}
            </el-tag>
          </div>
        </div>
      </div>
    </div>
    <el-tabs v-model="activeTab">
      <!-- ============================================= -->
      <!-- LOCATIONS -->
      <!-- ============================================= -->
      <el-tab-pane label="Locations" name="locations">
        <div class="tab-toolbar">
          <el-button type="primary" @click="openLocationDialog">
            Add Location
          </el-button>
        </div>
        <el-card shadow="never">
          <el-table v-loading="loadingLocations" :data="locations">
            <el-table-column prop="name" label="Location" min-width="220" />
            <el-table-column prop="userCount" label="Users" width="120" align="center" />
            <el-table-column label="Status" width="120">
              <template #default="{ row }">
                <el-tag :type="
                  row.isSuspended
                    ? 'warning'
                    : row.isActive
                      ? 'success'
                      : 'danger'
                ">
                  {{
                    row.isSuspended
                      ? 'Suspended'
                      : row.isActive
                        ? 'Active'
                        : 'Inactive'
                  }}
                </el-tag>

              </template>

            </el-table-column>

            <el-table-column label="Actions"
                             width="300"
                             align="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="openEditLocationDialog(row)">
                  Edit
                </el-button>

                <el-button
                  v-if="!row.isActive || row.isSuspended"
                  link
                  type="success"
                  @click="setLocationStatus(row, 'active')"
                >
                  Activate
                </el-button>

                <el-button
                  v-if="row.isActive || row.isSuspended"
                  link
                  type="danger"
                  @click="setLocationStatus(row, 'inactive')"
                >
                  Deactivate
                </el-button>

                <el-button
                  v-if="!row.isSuspended"
                  link
                  type="warning"
                  @click="setLocationStatus(row, 'suspended')"
                >
                  Suspend
                </el-button>
              </template>
            </el-table-column>

          </el-table>

        </el-card>

      </el-tab-pane>

      <!-- ============================================= -->
      <!-- USERS -->
      <!-- ============================================= -->

      <el-tab-pane label="Users"
                   name="users">

        <div class="user-filter">

          <el-select v-model="selectedLocationId"
                     placeholder="Select location"
                     style="width: 280px"
                     @change="loadUsers">

            <el-option v-for="location in locations"
                       :key="location.id"
                       :label="location.name"
                       :value="location.id" />

          </el-select>

        </div>

        <el-card shadow="never">

          <el-table v-loading="loadingUsers"
                    :data="users">

            <el-table-column prop="name"
                             label="Name"
                             min-width="180" />

            <el-table-column prop="username"
                             label="Username"
                             min-width="150" />

            <el-table-column label="Password" min-width="155" align="center">
              <template #default>
                <div class="password-cell">
                  <span class="password-mask">••••••••</span>
                  <el-button
                    link
                    type="primary"
                    aria-label="Password information"
                    title="Password information"
                    @click="showPasswordInfo"
                  >
                    <el-icon><View /></el-icon>
                  </el-button>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="Reset" width="125" align="center">
              <template #default="{ row }">
                <el-button link type="primary" @click="openResetPassword(row)">
                  Reset Password
                </el-button>
              </template>
            </el-table-column>

            <el-table-column prop="roleName"
                             label="Role"
                             width="150" />

            <el-table-column prop="jobTitle"
                             label="Job Title"
                             min-width="160" />

            <el-table-column label="Status"
                             width="120">

              <template #default="{ row }">

                <el-tag :type="
                  row.isActive
                    ? 'success'
                    : 'danger'
                ">
                  {{
                    row.isActive
                      ? 'Active'
                      : 'Inactive'
                  }}
                </el-tag>

              </template>

            </el-table-column>

          </el-table>

        </el-card>

      </el-tab-pane>

    </el-tabs>

    <!-- Reset password: only System Admin may submit to the backend -->
    <el-dialog v-model="resetDialogVisible" title="Reset User Password" width="440px" :close-on-click-modal="false" @closed="clearResetForm">
      <p class="reset-password-description">Set a new password for <strong>{{ resettingUser?.name || resettingUser?.username }}</strong> ({{ resettingUser?.username }}).</p>
      <el-form label-position="top" @submit.prevent="submitResetPassword">
        <el-form-item label="New Password">
          <el-input v-model="resetPassword" type="password" show-password autocomplete="new-password" maxlength="128" placeholder="At least 8 characters" />
        </el-form-item>
        <el-form-item label="Confirm New Password">
          <el-input v-model="resetPasswordConfirm" type="password" show-password autocomplete="new-password" maxlength="128" placeholder="Enter password again" />
        </el-form-item>
      </el-form>
      <p class="reset-password-note">Existing sessions will be signed out after the password is reset.</p>
      <template #footer>
        <el-button :disabled="savingResetPassword" @click="resetDialogVisible = false">Cancel</el-button>
        <el-button type="primary" :loading="savingResetPassword" @click="submitResetPassword">Reset Password</el-button>
      </template>
    </el-dialog>

    <!-- ================================================= -->
    <!-- EDIT LOCATION -->
    <!-- ================================================= -->
    <el-dialog v-model="editLocationDialogVisible" title="Edit Location" width="450px">
      <el-form label-position="top">
        <el-form-item label="Location Name">
          <el-input v-model="editLocationName" maxlength="100" show-word-limit />
        </el-form-item>
        <el-form-item label="Allow Face Check-In">
          <el-switch v-model="editAllowFaceCheckin" />
        </el-form-item>
        <el-form-item label="Allow Promotions Consent">
          <el-switch v-model="editIsPromotionAllowed" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editLocationDialogVisible = false">Cancel</el-button>
        <el-button type="primary" :loading="savingEditLocation" @click="saveEditLocation">
          Save Changes
        </el-button>
      </template>
    </el-dialog>

    <!-- ================================================= -->
    <!-- ADD LOCATION -->
    <!-- ================================================= -->

    <el-dialog v-model="locationDialogVisible"
               title="Add Location"
               width="450px">

      <el-form label-position="top">

        <el-form-item label="Location Name">
          <el-input v-model="newLocationName" />
        </el-form-item>

        <el-form-item label="Allow Face Check-In">
          <el-switch v-model="newAllowFaceCheckin" />
        </el-form-item>

        <el-form-item label="Allow Promotions Consent">
          <el-switch v-model="newIsPromotionAllowed" />
        </el-form-item>

      </el-form>

      <template #footer>

        <el-button @click="
          locationDialogVisible = false
        ">
          Cancel
        </el-button>

        <el-button type="primary"
                   :loading="savingLocation"
                   @click="saveLocation">
          Add Location
        </el-button>

      </template>

    </el-dialog>

  </div>
</template>

<script setup>

import {
  ref,
  onMounted
} from 'vue';

import {
  useRoute,
  useRouter
} from 'vue-router';

import {
  ElMessage,
  ElMessageBox
} from 'element-plus';

import { View } from '@element-plus/icons-vue';

import {
  getCompany,
  resetCompanyUserPassword
} from '@/api/company';

import {
  getCompanyLocations,
  createLocation,
  updateLocation,
  updateLocationStatus
} from '@/api/location';

import {
  getemployees
} from '@/api/employee';

const route =
    useRoute();

const router =
    useRouter();

const companyId =
    Number(
      route.params.companyId
    );

const company =
    ref(null);

const locations =
    ref([]);

const users =
    ref([]);

const activeTab =
    ref('locations');

const selectedLocationId =
    ref(null);

const loadingLocations =
    ref(false);

const loadingUsers =
    ref(false);

const resetDialogVisible = ref(false);
const resettingUser = ref(null);
const resetPassword = ref('');
const resetPasswordConfirm = ref('');
const savingResetPassword = ref(false);


const locationDialogVisible =
    ref(false);

const savingLocation =
    ref(false);

const newLocationName =
    ref('');
const newAllowFaceCheckin = ref(false);
const newIsPromotionAllowed = ref(false);

const editLocationDialogVisible = ref(false);
const savingEditLocation = ref(false);
const editingLocationId = ref(null);
const editLocationName = ref('');
const editAllowFaceCheckin = ref(false);
const editIsPromotionAllowed = ref(false);

async function loadCompany() {
  try {
    const response =
            await getCompany(
              companyId
            );

    company.value =
            response.data;
  } catch (error) {
    console.error(error);

    ElMessage.error(
      'Unable to load company.'
    );
  }
}

async function loadLocations() {
  loadingLocations.value =
        true;

  try {
    const response =
            await getCompanyLocations(
              companyId
            );

    locations.value =
            response.data || [];

    if (
      locations.value.length > 0 &&
            !selectedLocationId.value
    ) {
      selectedLocationId.value =
                locations.value[0].id;

      await loadUsers();
    }
  } catch (error) {
    console.error(error);

    ElMessage.error(
      'Unable to load locations.'
    );
  } finally {
    loadingLocations.value =
            false;
  }
}

async function loadUsers() {
  if (
    !selectedLocationId.value
  ) {
    users.value =
            [];

    return;
  }

  loadingUsers.value =
        true;

  try {
    const response =
            await getemployees(
              selectedLocationId.value
            );

    users.value =
            response.data || [];
  } catch (error) {
    console.error(error);

    ElMessage.error(
      'Unable to load users.'
    );
  } finally {
    loadingUsers.value =
            false;
  }
}

function openLocationDialog() {
  newLocationName.value =
        '';
  newAllowFaceCheckin.value = false;
  newIsPromotionAllowed.value = false;

  locationDialogVisible.value =
        true;
}

async function saveLocation() {
  if (
    !newLocationName.value
      .trim()
  ) {
    ElMessage.warning(
      'Location name is required.'
    );

    return;
  }

  savingLocation.value =
        true;

  try {
    await createLocation({
      companyId:
                companyId,

      name:
                newLocationName.value.trim(),
      allowFaceCheckin: newAllowFaceCheckin.value,
      isPromotionAllowed: newIsPromotionAllowed.value
    });

    ElMessage.success(
      'Location created successfully.'
    );

    locationDialogVisible.value =
            false;

    await loadLocations();
  } catch (error) {
    console.error(error);

    ElMessage.error(
      error?.response?.data?.message ||
            'Unable to create location.'
    );
  } finally {
    savingLocation.value =
            false;
  }
}

function openEditLocationDialog(row) {
  editingLocationId.value = row.id;
  editLocationName.value = row.name || '';
  editAllowFaceCheckin.value = row.allowFaceCheckin === true;
  editIsPromotionAllowed.value = row.isPromotionAllowed === true;
  editLocationDialogVisible.value = true;
}

async function saveEditLocation() {
  const name = editLocationName.value.trim();
  if (!name) {
    ElMessage.warning('Location name is required.');
    return;
  }

  savingEditLocation.value = true;
  try {
    await updateLocation(editingLocationId.value, {
      name,
      allowFaceCheckin: editAllowFaceCheckin.value,
      isPromotionAllowed: editIsPromotionAllowed.value
    });
    ElMessage.success('Location updated successfully.');
    editLocationDialogVisible.value = false;
    await loadLocations();
  } catch (error) {
    console.error(error);
    ElMessage.error(error?.response?.data?.message || 'Unable to update location.');
  } finally {
    savingEditLocation.value = false;
  }
}

async function setLocationStatus(row, status) {
  const actionLabel =
        status === 'active'
          ? 'Activate'
          : status === 'suspended'
            ? 'Suspend'
            : 'Deactivate';

  try {
    await ElMessageBox.confirm(
      `${actionLabel} ${row.name}?`,
      'Confirm',
      {
        type:
          status === 'active'
            ? 'info'
            : 'warning'
      }
    );

    await updateLocationStatus(
      row.id,
      status
    );

    ElMessage.success(
      `Location ${status}.`
    );

    await loadLocations();
  } catch (error) {
    if (
      error !== 'cancel' &&
      error !== 'close'
    ) {
      console.error(error);

      ElMessage.error(
        error?.response?.data?.message ||
          'Unable to update location status.'
      );
    }
  }
}

function clearResetForm() {
  resetPassword.value = '';
  resetPasswordConfirm.value = '';
  resettingUser.value = null;
}

function openResetPassword(row) {
  clearResetForm();
  resettingUser.value = row;
  resetDialogVisible.value = true;
}

async function submitResetPassword() {
  if (savingResetPassword.value || !resettingUser.value) return;
  if (resetPassword.value.length < 8 || resetPassword.value.length > 128) {
    ElMessage.warning('Password must be 8 to 128 characters.');
    return;
  }
  if (resetPassword.value !== resetPasswordConfirm.value) {
    ElMessage.warning('Passwords do not match.');
    return;
  }
  try {
    await ElMessageBox.confirm(
      `Reset the password for ${resettingUser.value.name || resettingUser.value.username}? Their active sessions will be signed out.`,
      'Confirm Password Reset',
      { type: 'warning', confirmButtonText: 'Reset Password' }
    );
  } catch { return; }

  savingResetPassword.value = true;
  try {
    await resetCompanyUserPassword(companyId, resettingUser.value.id, resetPassword.value);
    ElMessage.success('Password reset successfully. User must sign in again.');
    resetDialogVisible.value = false;
    clearResetForm();
  } catch (error) {
    ElMessage.error(error?.response?.data?.message || 'Unable to reset password.');
  } finally {
    savingResetPassword.value = false;
  }
}

function showPasswordInfo() {
  ElMessageBox.alert(
    'Passwords are securely hashed and cannot be revealed. To give this user access, use the authorized password reset process to set a new temporary password.',
    'Password protected',
    { confirmButtonText: 'OK', type: 'info' }
  );
}

function goBack() {
  router.push({
    name: 'Companies'
  });
}

onMounted(
  async () => {
    await Promise.all([
      loadCompany(),
      loadLocations()
    ]);
  }
);
</script>


<style scoped>
.password-cell {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.password-mask {
  letter-spacing: 1px;
  white-space: nowrap;
}
.reset-password-description { margin: 0 0 18px; }
.reset-password-note { color: var(--el-text-color-secondary); font-size: 12px; margin: 0; }
</style>
