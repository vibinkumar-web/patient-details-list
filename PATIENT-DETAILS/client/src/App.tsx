// App.tsx
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import PatientList from './pages/patientList';
import PatientForm from './pages/PatientForm';
import PatientView from './pages/patientView';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex">
                <div className="flex-shrink-0 flex items-center">
                  <h1 className="text-xl font-bold text-blue-600">Patient Management</h1>
                </div>
              </div>
              <div className="flex items-center">
                <Link
                  to="/patients"
                  className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-blue-600"
                >
                  Patients
                </Link>
                <Link
                  to="/patients/new"
                  className="ml-4 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-blue-600"
                >
                  New Patient
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/patients" element={<PatientList />} />
            <Route path="/patients/new" element={<PatientForm />} />
            <Route path="/patients/:id" element={<PatientView />} />
            <Route path="/patients/:id/edit" element={<PatientForm editMode={true} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;