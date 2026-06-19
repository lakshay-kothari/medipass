import { createBrowserRouter } from 'react-router-dom';
import App from './App';
import { PatientHome } from './features/patient/PatientHome';
import { DoctorDashboard } from './features/doctor/DoctorDashboard';
import { EmergencyMode } from './features/emergency/EmergencyMode';
import { UploadsPage } from './features/uploads/UploadsPage';

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <App />,
      children: [
        { index: true, element: <PatientHome /> },
        { path: 'uploads', element: <UploadsPage /> },
        { path: 'doctor', element: <DoctorDashboard /> },
      ],
    },
    // Emergency lives OUTSIDE the normal shell — its own full-screen theme break.
    { path: '/emergency', element: <EmergencyMode /> },
  ],
  { future: { v7_relativeSplatPath: true } },
);
