import {createSlice, PayloadAction} from '@reduxjs/toolkit';

export interface Department {
  _id: string;
  name: string;
  description?: string;
  status?: string;
}

interface DepartmentState {
  departments: Department[];
  loading: boolean;
}

const initialState: DepartmentState = {
  departments: [],
  loading: false,
};

export const departmentSlice = createSlice({
  name: 'department',
  initialState,
  reducers: {
    fetchDepartments: state => {
      state.loading = true;
    },
    setDepartments: (state, action: PayloadAction<Department[]>) => {
      state.departments = action.payload;
      state.loading = false;
    },
  },
});

export default departmentSlice;
