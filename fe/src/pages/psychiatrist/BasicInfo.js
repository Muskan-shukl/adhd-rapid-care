import React from "react";

const BasicInfo = ({ assessment }) => {
  const basicInfo = assessment?.responses?.basicInfo || {};
  const patientName = assessment?.patient?.name || "N/A";
  const patientId = assessment?.patient?._id || "N/A";

  return (
    <div className="bg-white rounded-xl p-6">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-gray-800">
          {patientName} ({patientId})
        </h2>
        <p className="text-sm text-gray-500">ADHD Assessment</p>
      </div>

      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Basic Information
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
        <div>
          <p className="font-medium">Full Name</p>
          <p>{patientName}</p>
        </div>
        <div>
          <p className="font-medium">Age</p>
          <p>{basicInfo.age || "N/A"}</p>
        </div>
        <div>
          <p className="font-medium">Gender</p>
          <p>{basicInfo.gender || basicInfo.sex || "N/A"}</p>
        </div>
        <div>
          <p className="font-medium">Language</p>
          <p>{basicInfo.language || "N/A"}</p>
        </div>
        <div>
          <p className="font-medium">Timezone</p>
          <p>{basicInfo.timezone || "N/A"}</p>
        </div>
      </div>
    </div>
  );
};

export default BasicInfo;

