// src/features/workshops/workshopSlice.js
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const authHeader = (getState) => ({
  headers: { Authorization: `Bearer ${getState().auth.token}` },
});

// ── Public thunks ─────────────────────────────────────────────────────────────

export const fetchPublicWorkshops = createAsyncThunk(
  'workshops/fetchPublic',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await axios.get(`${API}/api/workshops`, { params });
      return data.data || data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch workshops');
    }
  }
);

export const fetchWorkshopById = createAsyncThunk(
  'workshops/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axios.get(`${API}/api/workshops/${id}`);
      return data.data || data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch workshop');
    }
  }
);

export const registerForWorkshop = createAsyncThunk(
  'workshops/register',
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(`${API}/api/workshops/register`, formData);
      return data.data || data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Registration failed');
    }
  }
);

// ── Admin thunks ──────────────────────────────────────────────────────────────

export const fetchAdminWorkshops = createAsyncThunk(
  'workshops/fetchAdminAll',
  async (params = {}, { getState, rejectWithValue }) => {
    try {
      const { data } = await axios.get(`${API}/api/workshops/admin/all`, {
        ...authHeader(getState),
        params,
      });
      return data.data || data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch workshops');
    }
  }
);

export const fetchWorkshopStats = createAsyncThunk(
  'workshops/fetchStats',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { data } = await axios.get(`${API}/api/workshops/admin/stats`, authHeader(getState));
      return data.data || data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch stats');
    }
  }
);

export const createWorkshop = createAsyncThunk(
  'workshops/create',
  async (workshopData, { getState, rejectWithValue }) => {
    try {
      const { data } = await axios.post(`${API}/api/workshops`, workshopData, authHeader(getState));
      return data.data || data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create workshop');
    }
  }
);

export const updateWorkshop = createAsyncThunk(
  'workshops/update',
  async ({ id, ...updates }, { getState, rejectWithValue }) => {
    try {
      const { data } = await axios.put(`${API}/api/workshops/${id}`, updates, authHeader(getState));
      return data.data || data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update workshop');
    }
  }
);

export const deleteWorkshop = createAsyncThunk(
  'workshops/delete',
  async (id, { getState, rejectWithValue }) => {
    try {
      await axios.delete(`${API}/api/workshops/${id}`, authHeader(getState));
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete workshop');
    }
  }
);

export const fetchWorkshopRegistrations = createAsyncThunk(
  'workshops/fetchRegistrations',
  async (params = {}, { getState, rejectWithValue }) => {
    try {
      const { data } = await axios.get(`${API}/api/workshops/admin/registrations`, {
        ...authHeader(getState),
        params,
      });
      return data.data || data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch registrations');
    }
  }
);

export const updateWorkshopRegistration = createAsyncThunk(
  'workshops/updateRegistration',
  async ({ id, ...updates }, { getState, rejectWithValue }) => {
    try {
      const { data } = await axios.put(`${API}/api/workshops/admin/registrations/${id}`, updates, authHeader(getState));
      return data.data || data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update registration');
    }
  }
);

export const deleteWorkshopRegistration = createAsyncThunk(
  'workshops/deleteRegistration',
  async (id, { getState, rejectWithValue }) => {
    try {
      await axios.delete(`${API}/api/workshops/admin/registrations/${id}`, authHeader(getState));
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete registration');
    }
  }
);

// ── Slice ─────────────────────────────────────────────────────────────────────

const workshopSlice = createSlice({
  name: 'workshops',
  initialState: {
    // Public
    publicWorkshops:       [],
    publicWorkshopsMeta:   null,
    publicStatus:          'idle',
    publicError:           null,
    // Single workshop
    currentWorkshop:       null,
    currentStatus:         'idle',
    currentError:          null,
    // Admin list
    adminWorkshops:        [],
    adminWorkshopsMeta:    null,
    adminStatus:           'idle',
    adminError:            null,
    // Stats
    stats:                 null,
    statsStatus:           'idle',
    // Registrations
    registrations:         [],
    registrationsMeta:     null,
    registrationsStatus:   'idle',
    registrationsError:    null,
    // Submit
    submitStatus:          'idle',
    submitError:           null,
  },
  reducers: {
    clearWorkshopError(state) {
      state.publicError = null; state.adminError = null;
      state.currentError = null; state.submitError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchPublicWorkshops
      .addCase(fetchPublicWorkshops.pending,   (s) => { s.publicStatus = 'loading'; s.publicError = null; })
      .addCase(fetchPublicWorkshops.fulfilled, (s, a) => { s.publicStatus = 'succeeded'; s.publicWorkshops = a.payload.workshops || []; s.publicWorkshopsMeta = a.payload.meta || null; })
      .addCase(fetchPublicWorkshops.rejected,  (s, a) => { s.publicStatus = 'failed'; s.publicError = a.payload; })
      // fetchWorkshopById
      .addCase(fetchWorkshopById.pending,   (s) => { s.currentStatus = 'loading'; s.currentError = null; })
      .addCase(fetchWorkshopById.fulfilled, (s, a) => { s.currentStatus = 'succeeded'; s.currentWorkshop = a.payload; })
      .addCase(fetchWorkshopById.rejected,  (s, a) => { s.currentStatus = 'failed'; s.currentError = a.payload; })
      // registerForWorkshop
      .addCase(registerForWorkshop.pending,   (s) => { s.submitStatus = 'loading'; s.submitError = null; })
      .addCase(registerForWorkshop.fulfilled, (s) => { s.submitStatus = 'succeeded'; })
      .addCase(registerForWorkshop.rejected,  (s, a) => { s.submitStatus = 'failed'; s.submitError = a.payload; })
      // fetchAdminWorkshops
      .addCase(fetchAdminWorkshops.pending,   (s) => { s.adminStatus = 'loading'; s.adminError = null; })
      .addCase(fetchAdminWorkshops.fulfilled, (s, a) => { s.adminStatus = 'succeeded'; s.adminWorkshops = a.payload.workshops || []; s.adminWorkshopsMeta = a.payload.meta || null; })
      .addCase(fetchAdminWorkshops.rejected,  (s, a) => { s.adminStatus = 'failed'; s.adminError = a.payload; })
      // fetchWorkshopStats
      .addCase(fetchWorkshopStats.pending,   (s) => { s.statsStatus = 'loading'; })
      .addCase(fetchWorkshopStats.fulfilled, (s, a) => { s.statsStatus = 'succeeded'; s.stats = a.payload; })
      .addCase(fetchWorkshopStats.rejected,  (s) => { s.statsStatus = 'failed'; })
      // createWorkshop
      .addCase(createWorkshop.fulfilled, (s, a) => { s.adminWorkshops.unshift(a.payload); })
      // updateWorkshop
      .addCase(updateWorkshop.fulfilled, (s, a) => {
        const idx = s.adminWorkshops.findIndex(w => w._id === a.payload._id);
        if (idx !== -1) s.adminWorkshops[idx] = a.payload;
        if (s.currentWorkshop?._id === a.payload._id) s.currentWorkshop = a.payload;
      })
      // deleteWorkshop
      .addCase(deleteWorkshop.fulfilled, (s, a) => { s.adminWorkshops = s.adminWorkshops.filter(w => w._id !== a.payload); })
      // fetchWorkshopRegistrations
      .addCase(fetchWorkshopRegistrations.pending,   (s) => { s.registrationsStatus = 'loading'; s.registrationsError = null; })
      .addCase(fetchWorkshopRegistrations.fulfilled, (s, a) => { s.registrationsStatus = 'succeeded'; s.registrations = a.payload.registrations || []; s.registrationsMeta = a.payload.meta || null; })
      .addCase(fetchWorkshopRegistrations.rejected,  (s, a) => { s.registrationsStatus = 'failed'; s.registrationsError = a.payload; })
      // updateWorkshopRegistration
      .addCase(updateWorkshopRegistration.fulfilled, (s, a) => {
        const idx = s.registrations.findIndex(r => r._id === a.payload._id);
        if (idx !== -1) s.registrations[idx] = a.payload;
      })
      // deleteWorkshopRegistration
      .addCase(deleteWorkshopRegistration.fulfilled, (s, a) => { s.registrations = s.registrations.filter(r => r._id !== a.payload); });
  },
});

export const { clearWorkshopError } = workshopSlice.actions;

// Selectors
export const selectPublicWorkshops     = (s) => s.workshops.publicWorkshops;
export const selectPublicStatus        = (s) => s.workshops.publicStatus;
export const selectCurrentWorkshop     = (s) => s.workshops.currentWorkshop;
export const selectCurrentStatus       = (s) => s.workshops.currentStatus;
export const selectAdminWorkshops      = (s) => s.workshops.adminWorkshops;
export const selectAdminWorkshopsMeta  = (s) => s.workshops.adminWorkshopsMeta;
export const selectAdminWorkshopStatus = (s) => s.workshops.adminStatus;
export const selectWorkshopStats       = (s) => s.workshops.stats;
export const selectWorkshopStatsStatus = (s) => s.workshops.statsStatus;
export const selectWsRegistrations     = (s) => s.workshops.registrations;
export const selectWsRegistrationsMeta = (s) => s.workshops.registrationsMeta;
export const selectWsRegistrationsStatus = (s) => s.workshops.registrationsStatus;
export const selectSubmitStatus        = (s) => s.workshops.submitStatus;
export const selectSubmitError         = (s) => s.workshops.submitError;

export default workshopSlice.reducer;
