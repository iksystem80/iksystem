import request from '@/utils/request';
import { useUserStore } from '@/store/modules/user';

export function uploadphoto(data) {
  return request({
    url: '/customer/uploadphoto',
    method: 'post',
    data
  });
}

export function savecustomer(data) {
  return request({
    url: '/customer/savecustomer',
    method: 'post',
    data
  });
}

export function importCustomers(data) {
  return request({
    url: '/customer/importcustomers',
    method: 'post',
    data,
    timeout: 300000
  });
}

export function getcustomers(locationid) {
  return request({
    url: '/customer/getall',
    method: 'get',
    params: { locationid }
  });
}
//
export function getcustomerbyid(id) {
  return request({
    url: '/customer/getcustomerbyid',
    method: 'get',
    params: { id, locationid: useUserStore().locationId }
  });
}
export function deletecustomer(id) {
  return request({
    url: '/customer/delete',
    method: 'delete',
    params: { id, locationid: useUserStore().locationId }
  });
}
export function updatestatus(id) {
  return request({
    url: '/customer/updatestatus',
    method: 'put',
    params: { id, locationid: useUserStore().locationId }
  });
}

export function checkin(data) {
  return request({
    url: '/customer/checkin',
    method: 'post',
    data
  });
}

export function saveMarketingConsent(data) {
  return request({
    url: '/customer/marketing-consent',
    method: 'post',
    data
  });
}

export function checkout(data) {
  return request({ url: '/customer/checkout', method: 'post', data });
}

export function getcheckin(locationid) {
  return request({
    url: '/customer/getcheckin',
    method: 'get',
    params: { locationid }
  });
}

export function approvecheckin(id, userid) {
  return request({
    url: '/customer/approvecheckin',
    method: 'put',
    params: { id, locationid: useUserStore().locationId }
  });
}

export function saveassignmachine(data) {
  return request({
    url: '/customer/saveassignmachine',
    method: 'post',
    data,
    // Cloudinary uploads can take longer than the default 30-second API timeout.
    timeout: 150000
  });
}

export function updateCustomerAccount(data) {
  return request({
    url: '/customer/updateCustomerAccount',
    method: 'PUT',
    data: { ...data, locationid: useUserStore().locationId }
  });
}

export function getcustomerlogs(id) {
  return request({
    url: '/customer/getcustomerlogs',
    method: 'get',
    params: { id, locationid: useUserStore().locationId }
  });
}

export function getcustomeractivity(id, locationid) {
  return request({
    url: '/customer/getcustomeractivity',
    method: 'get',
    params: {
      id,
      locationid
    }
  });
}

//

export function checkmatcheligibility(customerid, locationid) {
  return request({
    url: '/customer/checkmatcheligibility',
    method: 'get',
    params: {
      customerid,
      locationid
    }
  });
}
