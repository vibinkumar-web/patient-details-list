// PatientForm.tsx
import { useState, useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { TAMIL_NADU_PINCODES } from "./constants";

interface PatientData {
  givenName: string;
  familyName: string;
  gender: string;
  birthDate: string;
  age: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  district: string;
  state: string;
  postalCode: string;
  birthDateEstimated: boolean;
}

interface PincodeData {
  pincode: string;
  city: string;
  district: string;
  state: string;
}

export default function PatientForm({ editMode = false }: { editMode?: boolean }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<PatientData>({
    givenName: "",
    familyName: "",
    gender: "",
    birthDate: "",
    age: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    district: "",
    state: "",
    postalCode: "",
    birthDateEstimated: false,
  });

  const [errors, setErrors] = useState<Partial<PatientData>>({});
  const [pincodeSuggestions, setPincodeSuggestions] = useState<PincodeData[]>([]);
  const [showPincodeDropdown, setShowPincodeDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const calculateAge = useCallback((birthDate: string): string => {
    if (!birthDate) return "";
    const today = new Date();
    const birthDateObj = new Date(birthDate);
    let age = today.getFullYear() - birthDateObj.getFullYear();
    const monthDiff = today.getMonth() - birthDateObj.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDateObj.getDate())) {
      age--;
    }
    return age.toString();
  }, []);

  const calculateBirthDate = useCallback((age: string): string => {
    if (!age || isNaN(Number(age))) return "";
    const today = new Date();
    const birthYear = today.getFullYear() - parseInt(age);
    const birthDate = new Date(birthYear, 5, 1);
    const year = birthDate.getFullYear();
    const month = String(birthDate.getMonth() + 1).padStart(2, "0");
    const day = String(birthDate.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }, []);

  useEffect(() => {
    if (editMode && id) {
      const fetchPatient = async () => {
        setIsLoading(true);
        try {
          const response = await fetch(`http://localhost:3000/patients/${id}`);
          if (!response.ok) {
            throw new Error('Patient not found');
          }
          const data = await response.json();
          setPatient({
            givenName: data.givenName,
            familyName: data.familyName,
            gender: data.gender,
            birthDate: data.birthDate,
            age: data.birthDateEstimated ? calculateAge(data.birthDate) : "",
            phone: data.phone,
            addressLine1: data.addressLine1,
            addressLine2: data.addressLine2 || "",
            city: data.city,
            district: data.district || "",
            state: data.state,
            postalCode: data.postalCode,
            birthDateEstimated: data.birthDateEstimated,
          });
        } catch (err) {
          if (err instanceof Error) {
            setApiError(err.message);
          } else {
            setApiError('An unknown error occurred');
          }
        } finally {
          setIsLoading(false);
        }
      };
      fetchPatient();
    }
  }, [editMode, id, calculateAge]);

  const handleBirthDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    const age = calculateAge(value);
    setPatient(prev => ({
      ...prev,
      birthDate: value,
      age,
      birthDateEstimated: false,
    }));
    setErrors(prev => ({ ...prev, birthDate: undefined, age: undefined }));
  };

  const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    if (value === "" || /^\d{0,3}$/.test(value)) {
      const birthDate = value ? calculateBirthDate(value) : "";
      setPatient(prev => ({
        ...prev,
        age: value,
        birthDate,
        birthDateEstimated: !!value,
      }));
      setErrors(prev => ({ ...prev, age: undefined, birthDate: undefined }));
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setPatient(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const handlePincodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    if (value === "" || /^\d{0,6}$/.test(value)) {
      setPatient(prev => ({
        ...prev,
        postalCode: value,
        city: "",
        district: "",
        state: "",
      }));
      if (value.length >= 2) {
        const filtered = TAMIL_NADU_PINCODES.filter(p => p.pincode.startsWith(value));
        setPincodeSuggestions(filtered);
        setShowPincodeDropdown(filtered.length > 0);
      } else {
        setShowPincodeDropdown(false);
      }
    }
    setErrors(prev => ({ ...prev, postalCode: undefined }));
  };

  const handlePincodeSelect = (pincodeData: PincodeData) => {
    setPatient(prev => ({
      ...prev,
      postalCode: pincodeData.pincode,
      city: pincodeData.city,
      district: pincodeData.district,
      state: pincodeData.state,
    }));
    setShowPincodeDropdown(false);
  };

  useEffect(() => {
    if (patient.postalCode.length === 6) {
      const matchingPincode = TAMIL_NADU_PINCODES.find(
        p => p.pincode === patient.postalCode
      );
      if (matchingPincode) {
        setPatient(prev => ({
          ...prev,
          city: matchingPincode.city,
          district: matchingPincode.district,
          state: matchingPincode.state,
        }));
      }
    }
  }, [patient.postalCode]);

  const validate = (): boolean => {
    const newErrors: Partial<PatientData> = {};
    if (!patient.givenName.trim()) newErrors.givenName = "First name is required";
    if (!patient.familyName.trim()) newErrors.familyName = "Last name is required";
    if (!patient.gender) newErrors.gender = "Gender is required";
    if (!patient.birthDate && !patient.age) {
      newErrors.birthDate = "Either birth date or age is required";
      newErrors.age = "Either birth date or age is required";
    }
    if (!patient.phone.trim()) newErrors.phone = "Phone number is required";
    if (!patient.addressLine1.trim()) newErrors.addressLine1 = "Address line 1 is required";
    if (!patient.postalCode.trim()) newErrors.postalCode = "Pincode is required";
    if (patient.postalCode.trim().length !== 6)
      newErrors.postalCode = "Pincode must be 6 digits";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submitPatientData = async (patientData: PatientData) => {
    setIsLoading(true);
    setApiError(null);
    try {
      const payload = {
        givenName: patientData.givenName,
        familyName: patientData.familyName,
        gender: patientData.gender,
        birthDate: patientData.birthDate || calculateBirthDate(patientData.age),
        birthDateEstimated: patientData.birthDateEstimated,
        phone: patientData.phone,
        addressLine1: patientData.addressLine1,
        addressLine2: patientData.addressLine2,
        city: patientData.city,
        district: patientData.district,
        state: patientData.state,
        postalCode: patientData.postalCode,
      };

      const url = editMode && id ? `http://localhost:3000/patients/${id}` : 'http://localhost:3000/patients';
      const method = editMode && id ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      navigate(`/patients/${data.id}`);
    } catch (err) {
      if (err instanceof Error) {
        setApiError(err.message);
      } else {
        setApiError('Failed to submit patient data. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      await submitPatientData(patient);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="bg-blue-600 py-4 px-6">
            <h1 className="text-2xl font-bold text-white">
              {editMode ? "Edit Patient" : "Patient Registration"}
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {apiError && (
              <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                {apiError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="givenName" className="block text-sm font-medium text-gray-700 mb-1">
                  First Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="givenName"
                  name="givenName"
                  value={patient.givenName}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.givenName ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.givenName && (
                  <p className="mt-1 text-sm text-red-600">{errors.givenName}</p>
                )}
              </div>

              <div>
                <label htmlFor="familyName" className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="familyName"
                  name="familyName"
                  value={patient.familyName}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.familyName ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.familyName && (
                  <p className="mt-1 text-sm text-red-600">{errors.familyName}</p>
                )}
              </div>

              <div>
                <label htmlFor="birthDate" className="block text-sm font-medium text-gray-700 mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  id="birthDate"
                  name="birthDate"
                  value={patient.birthDate}
                  onChange={handleBirthDateChange}
                  max={new Date().toISOString().split("T")[0]}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.birthDate ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.birthDate && (
                  <p className="mt-1 text-sm text-red-600">{errors.birthDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-1">
                  Age (if birth date not known)
                </label>
                <input
                  type="number"
                  id="age"
                  name="age"
                  min="0"
                  max="120"
                  value={patient.age}
                  onChange={handleAgeChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.age ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Enter age"
                />
                {errors.age && (
                  <p className="mt-1 text-sm text-red-600">{errors.age}</p>
                )}
              </div>

              <div>
                <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
                  Gender <span className="text-red-500">*</span>
                </label>
                <select
                  id="gender"
                  name="gender"
                  value={patient.gender}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.gender ? "border-red-500" : "border-gray-300"
                  }`}
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer-not-to-say">Prefer not to say</option>
                </select>
                {errors.gender && (
                  <p className="mt-1 text-sm text-red-600">{errors.gender}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={patient.phone}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.phone ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                )}
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Address Details
              </h2>

              <div className="relative mb-4">
                <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 mb-1">
                  Pincode <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="postalCode"
                  name="postalCode"
                  maxLength={6}
                  value={patient.postalCode}
                  onChange={handlePincodeChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.postalCode ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="6 digits"
                />
                {errors.postalCode && (
                  <p className="mt-1 text-sm text-red-600">{errors.postalCode}</p>
                )}

                {showPincodeDropdown && (
                  <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md border border-gray-300 max-h-60 overflow-auto">
                    {pincodeSuggestions.map((pincodeData) => (
                      <div
                        key={pincodeData.pincode}
                        className="px-4 py-2 hover:bg-blue-50 cursor-pointer"
                        onClick={() => handlePincodeSelect(pincodeData)}
                      >
                        {pincodeData.pincode} - {pincodeData.city}, {pincodeData.district}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={patient.city}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="district" className="block text-sm font-medium text-gray-700 mb-1">
                    District
                  </label>
                  <input
                    type="text"
                    id="district"
                    name="district"
                    value={patient.district}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    id="state"
                    name="state"
                    value={patient.state}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="addressLine1" className="block text-sm font-medium text-gray-700 mb-1">
                  Address Line 1 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="addressLine1"
                  name="addressLine1"
                  value={patient.addressLine1}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.addressLine1 ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.addressLine1 && (
                  <p className="mt-1 text-sm text-red-600">{errors.addressLine1}</p>
                )}
              </div>

              <div className="mb-4">
                <label htmlFor="addressLine2" className="block text-sm font-medium text-gray-700 mb-1">
                  Address Line 2
                </label>
                <input
                  type="text"
                  id="addressLine2"
                  name="addressLine2"
                  value={patient.addressLine2}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-between pt-6">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                disabled={isLoading}
              >
                {isLoading
                  ? "Saving..."
                  : editMode
                  ? "Update Patient"
                  : "Register Patient"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}