import React from 'react';

const NewPrescription = () => {
  return (
    <div className=" min-h-screen">
  {/* Page Title
  <h1 className="text-2xl font-semibold text-center text-gray-800 mb-8">
    New Prescription
  </h1> */}
      {/* Patient Info Card */}
      <div className="bg-white p-6 rounded-lg shadow border border-gray-200 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div>
          <p className="text-gray-500">Patient Name</p>
          <p className="font-medium text-gray-800">Sarah Wilson</p>
          <p className="text-xs text-gray-500">#12345</p>
        </div>
        <div>
          <p className="text-gray-500">Age / Gender</p>
          <p className="font-medium text-gray-800">28 · Female</p>
        </div>
        <div>
          <p className="text-gray-500">Assessment Status</p>
          <p className="flex items-center gap-2 text-green-600 font-medium">
            <span className="w-2 h-2 bg-green-500 rounded-full inline-block" /> Completed
          </p>
        </div>
      </div>

      {/* Search Medication */}
      <div className="bg-white p-4 rounded-lg shadow border border-gray-200 mb-6">
        <input
          type="text"
          placeholder="Search medication..."
          className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Dosage & Route */}
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <label className="block text-sm font-medium text-gray-700 mb-2 ">Dosage *</label>
          <input
            type="text"
            placeholder="Enter dosage"
            className="w-full mb-4 px-4 py-2 border border-gray-300 rounded-md text-sm"
          />

          <label className="block text-sm font-medium text-gray-700 mb-2">Route *</label>
      <div className="relative w-full mb-4">
  <select className="w-full appearance-none px-4 py-2 border border-gray-300 rounded-md text-sm bg-white">
    <option>Select route</option>
    <option>Oral</option>
    <option>Intramuscular</option>
    <option>Subcutaneous</option>
    <option>Buccal</option>
  </select>
  <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
    <svg
      className="w-4 h-4 text-black"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  </div>
</div>
        </div>

        {/* Frequency & Start Date */}
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <label className="block text-sm font-medium text-gray-700 mb-2">Frequency *</label>
          <div className="relative w-full mb-4">
  <select className="w-full appearance-none px-4 py-2 border border-gray-300 rounded-md text-sm bg-white">
    <option>Select frequency</option>
    <option>Daily</option>
    <option>Weekly</option>
    <option>Monthly</option>
  </select>

  {/* Dropdown Icon */}
  <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
    <svg
      className="w-4 h-4 text-black"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  </div>
</div>
          <label className="block text-sm font-medium text-gray-700 mb-2 bg-white">Start Date *</label>
          <input
            type="date"
            className="w-full px-4 py-2 border border-gray-300 rounded-md text-sm"
          />
        </div>

        {/* Duration */}
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <label className="block text-sm font-medium text-gray-700 mb-2 ">Duration *</label>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Enter duration"
              className="w-full px-4 py-2 border border-gray-300 rounded-md text-sm"
            />
            <select className="px-4 py-2 border border-gray-300 rounded-md text-sm bg-white">
              <option>days</option>
            </select>
          </div>
        </div>

        {/* Refills */}
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <label className="block text-sm font-medium text-gray-700 mb-2">Refills Allowed *</label>
          <input
            type="number"
            placeholder="0–5"
            className="w-full px-4 py-2 border border-gray-300 rounded-md text-sm"
          />
        </div>
      </div>

      {/* Notes & Actions */}
      <div className="bg-white rounded-xl p-6 border border-gray-200 mt-6">
        {/* Notes */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes & Instructions
          </label>
          <textarea
            className="w-full border border-gray-300 rounded-md p-3 text-sm focus:ring-blue-500 focus:border-blue-500"
            rows={4}
            placeholder="Enter any special instructions or notes..."
          ></textarea>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center text-sm text-gray-700">
            <input type="checkbox" id="pdf" className="mr-2" />
            <label htmlFor="pdf">Generate printable PDF after submit</label>
          </div>

          <div className="flex gap-4 justify-end">
            <button className="text-gray-600 hover:text-gray-800 text-sm">Cancel</button>
            <button className="bg-blue-500 text-white px-4 py-2 text-sm rounded hover:bg-blue-600">
              Create Prescription
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewPrescription;
