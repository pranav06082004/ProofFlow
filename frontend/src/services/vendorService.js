
import API from "./api";

const getAllVendors = async (params = {}) => {
  const response = await API.get("/vendors", { params });
  return response.data;
};

const getVendorById = async (id) => {
  const response = await API.get(`/vendors/${id}`);
  return response.data;
};

const createVendor = async (vendorData) => {
  const response = await API.post("/vendors", vendorData);
  return response.data;
};

const updateVendor = async (id, vendorData) => {
  const response = await API.put(`/vendors/${id}`, vendorData);
  return response.data;
};

const deactivateVendor = async (id) => {
  const response = await API.patch(`/vendors/${id}/deactivate`);
  return response.data;
};

const reactivateVendor = async (id) => {
  const response = await API.patch(`/vendors/${id}/reactivate`);
  return response.data;
};

const vendorService = {
  getAllVendors,
  getVendorById,
  createVendor,
  updateVendor,
  deactivateVendor,
  reactivateVendor
};

export default vendorService;
