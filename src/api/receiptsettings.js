import request from '@/utils/request';

export function getReceiptSettings(locationid) {
  return request({ url: '/customer/receipt-settings', method: 'get', params: { locationid } });
}
export function saveReceiptSetting(data) {
  return request({ url: '/customer/receipt-settings', method: 'post', data });
}
export function deleteReceiptSetting(id, locationid) {
  return request({ url: `/customer/receipt-settings/${id}`, method: 'delete', params: { locationid } });
}
export function reorderReceiptSettings(locationid, orderedIds) {
  return request({ url: '/customer/receipt-settings/order', method: 'put', data: { locationid, orderedIds } });
}
